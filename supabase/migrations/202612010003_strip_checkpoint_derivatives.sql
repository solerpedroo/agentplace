create or replace function public.save_pulse_workspace(p_workspace uuid, p_expected_revision bigint, p_checkpoint jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor_id uuid := auth.uid();
  saved_revision bigint;
  normalized jsonb;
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
  normalized := (p_checkpoint - 'opportunities' - 'recommendations')
    || jsonb_build_object('opportunities', '[]'::jsonb, 'recommendations', '[]'::jsonb);
  update public.pulse_workspace_states set revision = revision + 1, checkpoint = normalized, updated_at = now()
    where workspace_id = p_workspace and revision = p_expected_revision returning revision into saved_revision;
  if not found then raise serialization_failure; end if;
  insert into public.pulse_workspace_activity(workspace_id, revision, actor, event)
    values (p_workspace, saved_revision, actor_id, 'synthetic_checkpoint_saved');
  return jsonb_build_object('revision', saved_revision);
end;
$$;