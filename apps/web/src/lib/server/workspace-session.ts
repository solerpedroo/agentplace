import { z } from "zod";

export const workspaceIdSchema = z.uuid();
export const workspaceNameSchema = z.string().trim().min(2).max(100);
export const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(256),
}).strict();

export class WorkspaceError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type SupabaseConfig = { url: string; key: string; appOrigin: string };
type Session = { config: SupabaseConfig; token: string; userId: string };

export function configuredSupabase(): SupabaseConfig {
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, AGENTPLACE_APP_ORIGIN } = process.env;
  try {
    const endpoint = new URL(SUPABASE_URL ?? "");
    const app = new URL(AGENTPLACE_APP_ORIGIN ?? "");
    const trusted = (url: URL) => (url.protocol === "https:" || (
      url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    )) && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
    if (!trusted(endpoint) || !trusted(app) || !SUPABASE_PUBLISHABLE_KEY?.trim()) throw Error();
    const key = SUPABASE_PUBLISHABLE_KEY.trim();
    if (key.startsWith("sb_secret_")) throw Error();
    // Supabase CLI versions can expose a legacy JWT anon key.
    if (key.includes(".")) {
      const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()) as { role?: string };
      if (payload.role !== "anon") throw Error();
    } else if (!key.startsWith("sb_publishable_")) throw Error();
    return { url: endpoint.origin, key, appOrigin: app.origin };
  } catch {
    throw new WorkspaceError(503, "workspace_unconfigured");
  }
}

export function assertSameOrigin(request: Request, config: SupabaseConfig) {
  if (request.headers.get("origin") !== config.appOrigin) throw new WorkspaceError(403, "invalid_origin");
}

const cookieName = "agentplace-workspace-session";
const tokenSchema = z.string().max(3000).regex(/^[\w-]+\.[\w-]+\.[\w-]+$/);

function tokenFrom(request: Request) {
  const values = request.headers.get("cookie")?.split(";").map((value) => value.trim()) ?? [];
  const matches = values.filter((value) => value.startsWith(`${cookieName}=`));
  const token = matches.length === 1 ? matches[0].slice(cookieName.length + 1) : undefined;
  return tokenSchema.parse(token);
}

export function workspaceCookie(config: SupabaseConfig, token = "", maxAge = 0) {
  const secure = config.appOrigin.startsWith("https:") ? "; Secure" : "";
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

async function managedRequest(config: SupabaseConfig, path: string, init: RequestInit, token?: string) {
  const headers = new Headers(init.headers);
  headers.set("apikey", config.key);
  if (token) headers.set("authorization", `Bearer ${token}`);
  try {
    return await fetch(`${config.url}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new WorkspaceError(503, "workspace_upstream_unavailable");
  }
}

const signedSessionSchema = z.object({
  access_token: tokenSchema,
  expires_in: z.number().int().positive(),
});

export async function signIn(config: SupabaseConfig, credentials: z.infer<typeof credentialsSchema>) {
  const upstream = await managedRequest(config, "/auth/v1/token?grant_type=password", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(credentials),
  });
  if ([400, 401, 403].includes(upstream.status)) throw new WorkspaceError(401, "bad_credentials");
  if (upstream.status === 429) throw new WorkspaceError(429, "auth_rate_limit");
  if (!upstream.ok) throw new WorkspaceError(503, "workspace_upstream_unavailable");
  const session = signedSessionSchema.parse(await upstream.json());
  return workspaceCookie(config, session.access_token, Math.min(session.expires_in, 3600));
}

export async function authenticatedRequest(request: Request): Promise<Session> {
  const config = configuredSupabase();
  let token: string;
  try {
    token = tokenFrom(request);
  } catch {
    throw new WorkspaceError(401, "sign_in_required");
  }
  const upstream = await managedRequest(config, "/auth/v1/user", { method: "GET" }, token);
  if ([401, 403].includes(upstream.status)) throw new WorkspaceError(401, "sign_in_required");
  if (!upstream.ok) throw new WorkspaceError(503, "workspace_upstream_unavailable");
  const user = z.object({ id: z.uuid() }).parse(await upstream.json());
  return { config, token, userId: user.id };
}

const rpcError = z.object({ code: z.string() });

export async function workspaceRpc(session: Session, name: string, args: object = {}): Promise<unknown> {
  const upstream = await managedRequest(session.config, `/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(args),
  }, session.token);
  if (upstream.ok) return upstream.status === 204 ? null : upstream.json();

  const parsed = rpcError.safeParse(await upstream.json().catch(() => null));
  if (parsed.success && parsed.data.code === "40001") throw new WorkspaceError(409, "revision_conflict");
  if (parsed.success && parsed.data.code === "42501") throw new WorkspaceError(404, "workspace_not_found");
  if (parsed.success && parsed.data.code === "22023") throw new WorkspaceError(400, "invalid_workspace_data");
  if (upstream.status === 401) throw new WorkspaceError(401, "sign_in_required");
  if (upstream.status === 429) throw new WorkspaceError(429, "workspace_rate_limit");
  throw new WorkspaceError(503, "workspace_upstream_unavailable");
}

export async function reserveInterviewRequest(session: Session, workspaceId: string) {
  return (await workspaceRpc(session, "reserve_pulse_interview", { p_workspace: workspaceId })) === true;
}
