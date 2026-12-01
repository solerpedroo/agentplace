import { workspaceBody, workspaceFailure, workspaceJson } from "@/lib/server/workspace-http";
import { buildWorkspaceCheckpoint } from "@/lib/server/workspace-pulse";
import { assertSameOrigin, authenticatedRequest, workspaceIdSchema, workspaceRpc } from "@/lib/server/workspace-session";
import { materializeWorkspaceCheckpoint } from "@/lib/server/workspace-checkpoint";
import { workspaceStateSchema } from "@/lib/workspace-view";

type Context = { params: Promise<{ workspaceId: string }> };

export async function GET(request: Request, { params }: Context) {
  try {
    const session = await authenticatedRequest(request);
    const workspace = workspaceIdSchema.parse((await params).workspaceId);
    const raw = workspaceStateSchema.safeParse(await workspaceRpc(session, "read_pulse_workspace", { p_workspace: workspace }));
    if (!raw.success) return workspaceJson({ error: "invalid_stored_checkpoint" }, 503);
    const checkpoint = raw.data.checkpoint
      ? materializeWorkspaceCheckpoint(raw.data.checkpoint) ?? raw.data.checkpoint
      : null;
    const payload = { ...raw.data, checkpoint };
    return workspaceJson(workspaceStateSchema.parse(payload));
  } catch (error) {
    return workspaceFailure(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    const session = await authenticatedRequest(request);
    assertSameOrigin(request, session.config);
    const workspace = workspaceIdSchema.parse((await params).workspaceId);
    // Resolve read access through RLS before reading or processing the checkpoint.
    await workspaceRpc(session, "read_pulse_workspace", { p_workspace: workspace });
    const { persistable, expectedRevision } = buildWorkspaceCheckpoint(await workspaceBody(request, 200_000));
    return workspaceJson(await workspaceRpc(session, "save_pulse_workspace", {
      p_workspace: workspace,
      p_expected_revision: expectedRevision,
      p_checkpoint: persistable,
    }));
  } catch (error) {
    return workspaceFailure(error);
  }
}
