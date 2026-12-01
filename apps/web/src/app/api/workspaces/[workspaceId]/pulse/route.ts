import { workspaceBody, workspaceFailure, workspaceJson } from "@/lib/server/workspace-http";
import { buildWorkspaceCheckpoint } from "@/lib/server/workspace-pulse";
import { assertSameOrigin, authenticatedRequest, workspaceIdSchema, workspaceRpc } from "@/lib/server/workspace-session";
import { workspaceStateSchema } from "@/lib/workspace-view";

type Context = { params: Promise<{ workspaceId: string }> };

export async function GET(request: Request, { params }: Context) {
  try {
    const session = await authenticatedRequest(request);
    const workspace = workspaceIdSchema.parse((await params).workspaceId);
    const payload = workspaceStateSchema.safeParse(await workspaceRpc(session, "read_pulse_workspace", { p_workspace: workspace }));
    if (!payload.success) return workspaceJson({ error: "invalid_stored_checkpoint" }, 503);
    return workspaceJson(payload.data);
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
    const { checkpoint, expectedRevision } = buildWorkspaceCheckpoint(await workspaceBody(request, 200_000));
    return workspaceJson(await workspaceRpc(session, "save_pulse_workspace", {
      p_workspace: workspace,
      p_expected_revision: expectedRevision,
      p_checkpoint: checkpoint,
    }));
  } catch (error) {
    return workspaceFailure(error);
  }
}
