drop table if exists public.pulse_interview_quota;

create table if not exists public.pulse_interview_workspace_quota (
  usage_day date not null,
  workspace_id uuid not null references public.pulse_workspaces(id) on delete cascade,
  requests integer not null check (requests between 0 and 20),
  primary key (usage_day, workspace_id)
);

alter table public.pulse_interview_workspace_quota enable row level security;
revoke all on public.pulse_interview_workspace_quota from public, anon, authenticated;

create or replace function public.pulse_checkpoint_is_synthetic(p_checkpoint jsonb) returns boolean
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

create or replace function public.save_pulse_workspace(p_workspace uuid, p_expected_revision bigint, p_checkpoint jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor_id uuid := auth.uid();
  saved_revision bigint;
begin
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

create or replace function public.reserve_pulse_interview(p_workspace uuid) returns boolean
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