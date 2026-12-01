import { z } from "zod";
import { workspaceBody, workspaceFailure, workspaceJson } from "@/lib/server/workspace-http";
import { assertSameOrigin, authenticatedRequest, workspaceIdSchema, workspaceRpc } from "@/lib/server/workspace-session";

const changeSchema = z.object({ userId: z.uuid(), role: z.enum(["editor", "viewer", "remove"]) }).strict();

export async function PUT(request: Request, { params }: { params: Promise<{ workspaceId: string }> }) {
  try {
    const session = await authenticatedRequest(request);
    assertSameOrigin(request, session.config);
    const workspace = workspaceIdSchema.parse((await params).workspaceId);
    const { userId, role } = changeSchema.parse(await workspaceBody(request, 1024));
    await workspaceRpc(session, "set_pulse_workspace_member", { p_workspace: workspace, p_user: userId, p_role: role });
    return workspaceJson({ saved: true });
  } catch (error) {
    return workspaceFailure(error);
  }
}
