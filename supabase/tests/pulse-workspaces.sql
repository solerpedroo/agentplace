\set ON_ERROR_STOP on
begin;

insert into auth.users(id) values
  ('10000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000003'),
  ('10000000-0000-4000-8000-000000000004');

set local role anon;
do $$
begin
  begin
    perform public.list_pulse_workspaces();
    raise exception 'anon unexpectedly read workspaces';
  exception when insufficient_privilege then null;
  end;
end;
$$;

set local role authenticated;
do $$
declare
  workspace uuid;
  other_workspace uuid;
  owner_id constant uuid := '10000000-0000-4000-8000-000000000001';
  editor_id constant uuid := '10000000-0000-4000-8000-000000000002';
  viewer_id constant uuid := '10000000-0000-4000-8000-000000000003';
  stranger_id constant uuid := '10000000-0000-4000-8000-000000000004';
  checkpoint constant jsonb := '{"source":"synthetic_client","version":1,"opportunities":[],"recommendations":[],"experiments":[],"reports":[]}';
  workspaces jsonb;
  state jsonb;
begin
  perform set_config('request.jwt.claim.sub', owner_id::text, true);
  workspace := (public.create_pulse_workspace('Equipe A')->>'id')::uuid;
  perform public.set_pulse_workspace_member(workspace, editor_id, 'editor');
  perform public.set_pulse_workspace_member(workspace, viewer_id, 'viewer');
  state := public.save_pulse_workspace(workspace, 0, checkpoint);
  if (state->>'revision')::integer <> 1 then raise exception 'unexpected revision'; end if;
  begin
    perform public.save_pulse_workspace(workspace, 0, checkpoint);
    raise exception 'stale revision overwritten';
  exception when serialization_failure then null;
  end;
  begin
    update public.pulse_workspace_states set checkpoint = null where workspace_id = workspace;
    raise exception 'authenticated user bypassed writes through RPC';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', viewer_id::text, true);
  state := public.read_pulse_workspace(workspace);
  if jsonb_array_length(state->'activity') <> 2 then raise exception 'history missing'; end if;
  begin
    perform public.save_pulse_workspace(workspace, 1, checkpoint);
    raise exception 'viewer wrote checkpoint';
  exception when insufficient_privilege then null;
  end;
  if public.reserve_pulse_interview(workspace) then raise exception 'viewer used quota'; end if;

  perform set_config('request.jwt.claim.sub', editor_id::text, true);
  if (public.save_pulse_workspace(workspace, 1, checkpoint)->>'revision')::integer <> 2 then
    raise exception 'editor could not write';
  end if;
  begin
    perform public.save_pulse_workspace(workspace, 2, jsonb_build_object(
      'source', 'synthetic_client', 'version', 1,
      'diagnosis', jsonb_build_object('intake', jsonb_build_object('processes', jsonb_build_array(jsonb_build_object('evidence', 'observed')))),
      'opportunities', '[]'::jsonb, 'recommendations', '[]'::jsonb, 'experiments', '[]'::jsonb, 'reports', '[]'::jsonb
    ));
    raise exception 'non-synthetic checkpoint accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.set_pulse_workspace_member(workspace, stranger_id, 'editor');
    raise exception 'editor could grant access';
  exception when insufficient_privilege then null;
  end;
  for i in 1..20 loop
    if not public.reserve_pulse_interview(workspace) then raise exception 'unexpected quota exhaustion'; end if;
  end loop;
  if public.reserve_pulse_interview(workspace) then raise exception 'workspace exceeded shared quota'; end if;

  perform set_config('request.jwt.claim.sub', stranger_id::text, true);
  other_workspace := (public.create_pulse_workspace('Equipe B')->>'id')::uuid;
  workspaces := public.list_pulse_workspaces();
  if jsonb_array_length(workspaces) <> 1 or (workspaces->0->>'id')::uuid <> other_workspace then
    raise exception 'workspace list crossed tenant boundary';
  end if;
  if exists (select 1 from public.pulse_workspace_states where workspace_id = workspace)
    or exists (select 1 from public.pulse_workspace_activity where workspace_id = workspace) then
    raise exception 'RLS exposed another tenant';
  end if;
  begin
    perform public.read_pulse_workspace(workspace);
    raise exception 'RPC read crossed tenant boundary';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.save_pulse_workspace(workspace, 2, checkpoint);
    raise exception 'RPC write crossed tenant boundary';
  exception when insufficient_privilege then null;
  end;
  if not public.reserve_pulse_interview(other_workspace) then raise exception 'other workspace lost independent quota'; end if;

  perform set_config('request.jwt.claim.sub', owner_id::text, true);
  perform public.set_pulse_workspace_member(workspace, editor_id, 'remove');
  perform set_config('request.jwt.claim.sub', editor_id::text, true);
  begin
    perform public.read_pulse_workspace(workspace);
    raise exception 'removed editor retained access';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;
