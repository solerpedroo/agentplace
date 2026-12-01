import { z } from "zod";
import { workspaceBody, workspaceFailure, workspaceJson } from "@/lib/server/workspace-http";
import { assertSameOrigin, authenticatedRequest, workspaceNameSchema, workspaceRpc } from "@/lib/server/workspace-session";

export async function GET(request: Request) {
  try {
    const session = await authenticatedRequest(request);
    return workspaceJson(await workspaceRpc(session, "list_pulse_workspaces"));
  } catch (error) {
    return workspaceFailure(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await authenticatedRequest(request);
    assertSameOrigin(request, session.config);
    const { name } = z.object({ name: workspaceNameSchema }).strict().parse(await workspaceBody(request, 1024));
    return workspaceJson(await workspaceRpc(session, "create_pulse_workspace", { p_name: name }), 201);
  } catch (error) {
    return workspaceFailure(error);
  }
}
