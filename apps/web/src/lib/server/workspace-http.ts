import { z } from "zod";
import { WorkspaceError } from "./workspace-session";

export function workspaceJson(data: unknown, status = 200, cookie?: string) {
  const headers = new Headers({ "cache-control": "private, no-store" });
  if (cookie) headers.set("set-cookie", cookie);
  return Response.json(data, { status, headers });
}

export function workspaceFailure(error: unknown) {
  if (error instanceof WorkspaceError) return workspaceJson({ error: error.message }, error.status);
  if (error instanceof z.ZodError) return workspaceJson({ error: "invalid_workspace_data" }, 400);
  return workspaceJson({ error: "workspace_upstream_unavailable" }, 503);
}

export async function workspaceBody(request: Request, limit: number): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new WorkspaceError(415, "expected_json");
  }
  const declared = Number(request.headers.get("content-length"));
  if (declared > limit) throw new WorkspaceError(413, "body_too_large");
  const reader = request.body?.getReader();
  if (!reader) throw new WorkspaceError(400, "invalid_json");
  let timedOut = false;
  const deadline = setTimeout(() => {
    timedOut = true;
    void reader.cancel("timeout").catch(() => undefined);
  }, 3000);
  let length = 0;
  const chunks: Uint8Array[] = [];
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        void reader.cancel("body_too_large").catch(() => undefined);
        throw new WorkspaceError(413, "body_too_large");
      }
      chunks.push(value);
    }
    if (timedOut) throw new WorkspaceError(408, "request_timeout");
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)));
  } catch (error) {
    if (error instanceof WorkspaceError) throw error;
    throw new WorkspaceError(400, "invalid_json");
  } finally {
    clearTimeout(deadline);
    reader.releaseLock();
  }
}
