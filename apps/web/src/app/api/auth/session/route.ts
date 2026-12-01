import { workspaceBody, workspaceFailure, workspaceJson } from "@/lib/server/workspace-http";
import { assertSameOrigin, configuredSupabase, credentialsSchema, signIn, workspaceCookie } from "@/lib/server/workspace-session";

export async function POST(request: Request) {
  try {
    const config = configuredSupabase();
    assertSameOrigin(request, config);
    const credentials = credentialsSchema.parse(await workspaceBody(request, 1024));
    return workspaceJson({ signedIn: true }, 200, await signIn(config, credentials));
  } catch (error) {
    return workspaceFailure(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const config = configuredSupabase();
    assertSameOrigin(request, config);
    return workspaceJson({ signedIn: false }, 200, workspaceCookie(config));
  } catch (error) {
    return workspaceFailure(error);
  }
}
