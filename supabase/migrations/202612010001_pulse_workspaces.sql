create table public.pulse_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  created_at timestamptz not null default now()
);

create table public.pulse_workspace_members (
  workspace_id uuid not null references public.pulse_workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  primary key (workspace_id, user_id)
);
create index pulse_workspace_members_user_idx on public.pulse_workspace_members(user_id);

create table public.pulse_workspace_states (
  workspace_id uuid primary key references public.pulse_workspaces(id) on delete cascade,
  revision bigint not null default 0 check (revision between 0 and 9007199254740991),
  checkpoint jsonb,
  updated_at timestamptz not null default now(),
  check (checkpoint is null or (jsonb_typeof(checkpoint) = 'object' and octet_length(checkpoint::text) <= 262144))
);

create table public.pulse_workspace_activity (
  workspace_id uuid not null references public.pulse_workspaces(id) on delete cascade,
  revision bigint not null,
  actor uuid references auth.users(id) on delete set null,
  event text not null check (event in ('workspace_created', 'synthetic_checkpoint_saved')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, revision)
);

create table public.pulse_interview_workspace_quota (
  usage_day date not null,
  workspace_id uuid not null references public.pulse_workspaces(id) on delete cascade,
  requests integer not null check (requests between 0 and 20),
  primary key (usage_day, workspace_id)
);

alter table public.pulse_workspaces enable row level security;
alter table public.pulse_workspace_members enable row level security;
alter table public.pulse_workspace_states enable row level security;
alter table public.pulse_workspace_activity enable row level security;
alter table public.pulse_interview_workspace_quota enable row level security;

revoke all on public.pulse_workspaces, public.pulse_workspace_members, public.pulse_workspace_states,
  public.pulse_workspace_activity, public.pulse_interview_workspace_quota from public, anon, authenticated;
grant select on public.pulse_workspaces, public.pulse_workspace_members, public.pulse_workspace_states,
  public.pulse_workspace_activity to authenticated;

create policy pulse_member_self on public.pulse_workspace_members for select to authenticated
  using (user_id = (select auth.uid()));
create policy pulse_workspace_read on public.pulse_workspaces for select to authenticated
  using (exists (select 1 from public.pulse_workspace_members m where m.workspace_id = id and m.user_id = (select auth.uid())));
create policy pulse_state_read on public.pulse_workspace_states for select to authenticated
  using (exists (select 1 from public.pulse_workspace_members m where m.workspace_id = pulse_workspace_states.workspace_id and m.user_id = (select auth.uid())));
create policy pulse_activity_read on public.pulse_workspace_activity for select to authenticated
  using (exists (select 1 from public.pulse_workspace_members m where m.workspace_id = pulse_workspace_activity.workspace_id and m.user_id = (select auth.uid())));

create function public.list_pulse_workspaces() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name, 'role', m.role)
    order by w.created_at desc, w.id), '[]'::jsonb)
  from public.pulse_workspaces w
  join public.pulse_workspace_members m on m.workspace_id = w.id
  where m.user_id = (select auth.uid());
$$;

create function public.create_pulse_workspace(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor_id uuid := auth.uid();
  new_id uuid;
begin
  if actor_id is null then raise insufficient_privilege; end if;
  if p_name is null or char_length(btrim(p_name)) not between 2 and 100 then
    raise invalid_parameter_value;
  end if;
  -- Serialize workspace creation per account so simultaneous requests cannot bypass the cap.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor_id::text, 1));
  if (select count(*) from public.pulse_workspace_members where user_id = actor_id and role = 'owner') >= 10 then
    raise invalid_parameter_value;
  end if;
  insert into public.pulse_workspaces(name) values (btrim(p_name)) returning id into new_id;
  insert into public.pulse_workspace_members values (new_id, actor_id, 'owner');
  insert into public.pulse_workspace_states(workspace_id) values (new_id);
  insert into public.pulse_workspace_activity(workspace_id, revision, actor, event)
    values (new_id, 0, actor_id, 'workspace_created');
  return jsonb_build_object('id', new_id, 'name', btrim(p_name), 'role', 'owner');
end;
$$;

create function public.read_pulse_workspace(p_workspace uuid) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare
  result jsonb;
begin
  select jsonb_build_object('revision', s.revision, 'checkpoint', s.checkpoint, 'updatedAt', s.updated_at,
    'activity', (select coalesce(jsonb_agg(to_jsonb(a) order by a.revision desc), '[]'::jsonb) from (
      select revision, event, created_at as "createdAt"
      from public.pulse_workspace_activity where workspace_id = p_workspace order by revision desc limit 20
    ) a))
  into result from public.pulse_workspace_states s where s.workspace_id = p_workspace;
  if result is null then raise insufficient_privilege; end if;
  return result;
end;
$$;

create function public.pulse_checkpoint_is_synthetic(p_checkpoint jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  proc jsonb;
  exp jsonb;
begin
  if p_checkpoint ? 'diagnosis' and jsonb_typeof(p_checkpoint->'diagnosis') = 'object'
    and p_checkpoint->'diagnosis' ? 'intake'
    and jsonb_typeof(p_checkpoint->'diagnosis'->'intake'->'processes') = 'array' then
    for proc in select value from jsonb_array_elements(p_checkpoint->'diagnosis'->'intake'->'processes')
    loop
      if proc->>'evidence' is distinct from 'synthetic' then return false; end if;
    end loop;
  end if;
  for exp in select value from jsonb_array_elements(coalesce(p_checkpoint->'experiments', '[]'::jsonb))
  loop
    if coalesce(exp->'discovery'->>'baselineEvidence', '') is distinct from 'synthetic' then return false; end if;
  end loop;
  return true;
end;
$$;

create function public.save_pulse_workspace(p_workspace uuid, p_expected_revision bigint, p_checkpoint jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor_id uuid := auth.uid();
  saved_revision bigint;
begin
  -- Keeps authorization valid for the transaction even if membership is removed concurrently.
  perform 1 from public.pulse_workspace_members
    where workspace_id = p_workspace and user_id = actor_id and role in ('owner', 'editor') for share;
  if not found then raise insufficient_privilege; end if;
  if p_expected_revision is null or p_expected_revision < 0 or p_checkpoint is null
    or jsonb_typeof(p_checkpoint) <> 'object' or octet_length(p_checkpoint::text) > 262144
    or p_checkpoint->>'source' is distinct from 'synthetic_client'
    or p_checkpoint->'version' is distinct from '1'::jsonb
    or (p_checkpoint - array['source', 'version', 'diagnosis', 'opportunities', 'recommendations', 'experiments', 'reports']) <> '{}'::jsonb
    or coalesce(jsonb_typeof(p_checkpoint->'opportunities'), '') <> 'array'
    or coalesce(jsonb_typeof(p_checkpoint->'recommendations'), '') <> 'array'
    or coalesce(jsonb_typeof(p_checkpoint->'experiments'), '') <> 'array'
    or coalesce(jsonb_typeof(p_checkpoint->'reports'), '') <> 'array' then
    raise invalid_parameter_value;
  end if;
  if jsonb_array_length(p_checkpoint->'opportunities') > 6
    or jsonb_array_length(p_checkpoint->'recommendations') > 6
    or jsonb_array_length(p_checkpoint->'experiments') > 1
    or jsonb_array_length(p_checkpoint->'reports') > 1 then
    raise invalid_parameter_value;
  end if;
  if not public.pulse_checkpoint_is_synthetic(p_checkpoint) then
    raise invalid_parameter_value;
  end if;
  update public.pulse_workspace_states set revision = revision + 1, checkpoint = p_checkpoint, updated_at = now()
    where workspace_id = p_workspace and revision = p_expected_revision returning revision into saved_revision;
  if not found then raise serialization_failure; end if;
  insert into public.pulse_workspace_activity(workspace_id, revision, actor, event)
    values (p_workspace, saved_revision, actor_id, 'synthetic_checkpoint_saved');
  return jsonb_build_object('revision', saved_revision);
end;
$$;

create function public.reserve_pulse_interview(p_workspace uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  actor_id uuid := auth.uid();
begin
  perform 1 from public.pulse_workspace_members
    where workspace_id = p_workspace and user_id = actor_id and role in ('owner', 'editor') for share;
  if not found then return false; end if;
  insert into public.pulse_interview_workspace_quota(usage_day, workspace_id, requests)
    values ((now() at time zone 'UTC')::date, p_workspace, 1)
    on conflict (usage_day, workspace_id) do update set requests = pulse_interview_workspace_quota.requests + 1
      where pulse_interview_workspace_quota.requests < 20;
  return found;
end;
$$;

create function public.set_pulse_workspace_member(p_workspace uuid, p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.pulse_workspace_members
    where workspace_id = p_workspace and user_id = auth.uid() and role = 'owner' for share;
  if not found then raise insufficient_privilege; end if;
  if p_user is null or p_user = auth.uid() or p_role is null or p_role not in ('editor', 'viewer', 'remove') then
    raise invalid_parameter_value;
  end if;
  if p_role = 'remove' then
    delete from public.pulse_workspace_members
      where workspace_id = p_workspace and user_id = p_user and role <> 'owner';
    return;
  end if;
  if not exists (select 1 from auth.users where id = p_user) then raise invalid_parameter_value; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_workspace::text, 2));
  if not exists (select 1 from public.pulse_workspace_members where workspace_id = p_workspace and user_id = p_user)
    and (select count(*) from public.pulse_workspace_members where workspace_id = p_workspace) >= 50 then
    raise invalid_parameter_value;
  end if;
  insert into public.pulse_workspace_members as members(workspace_id, user_id, role)
    values (p_workspace, p_user, p_role)
    on conflict (workspace_id, user_id) do update set role = excluded.role where members.role <> 'owner';
end;
$$;

revoke all on function public.pulse_checkpoint_is_synthetic(jsonb), public.list_pulse_workspaces(), public.create_pulse_workspace(text),
  public.read_pulse_workspace(uuid), public.save_pulse_workspace(uuid, bigint, jsonb),
  public.reserve_pulse_interview(uuid), public.set_pulse_workspace_member(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.pulse_checkpoint_is_synthetic(jsonb), public.list_pulse_workspaces(), public.create_pulse_workspace(text),
  public.read_pulse_workspace(uuid), public.save_pulse_workspace(uuid, bigint, jsonb),
  public.reserve_pulse_interview(uuid), public.set_pulse_workspace_member(uuid, uuid, text) to authenticated;
