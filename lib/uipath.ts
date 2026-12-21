// Server-only helpers for UiPath Orchestrator. Never import this into a client component:
// it reads the client secret.
import "server-only";

export class UiPathError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

function env(name: string, fallback?: string): string {
  const v = process.env[name]?.trim() || fallback;
  if (!v) throw new UiPathError(`Server is missing the ${name} setting`, 500);
  return v;
}

const baseUrl = () => env("UIPATH_BASE_URL", "https://cloud.uipath.com").replace(/\/$/, "");
const orchUrl = (path: string) =>
  `${baseUrl()}/${env("UIPATH_ORG")}/${env("UIPATH_TENANT", "DefaultTenant")}/orchestrator_${path}`;
const odataString = (s: string) => `'${s.replace(/'/g, "''")}'`;

async function safeFetch(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new UiPathError("Could not reach UiPath. Check UIPATH_BASE_URL and UIPATH_ORG, and try again.");
  }
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.expiresAt - 60_000) return tokenCache.token;
  const res = await safeFetch(`${baseUrl()}/identity_/connect/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env("UIPATH_CLIENT_ID"),
      client_secret: env("UIPATH_CLIENT_SECRET"),
      scope: env("UIPATH_SCOPES", "OR.Jobs OR.Execution.Read OR.Folders.Read"),
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new UiPathError(`UiPath sign-in failed (${res.status}). Check the client ID, secret and scopes.`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

async function orch<T>(path: string, init: RequestInit = {}, folderId?: number): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${await getToken()}`,
    Accept: "application/json",
    ...(init.body ? { "Content-Type": "application/json" } : {}),
    ...(folderId ? { "X-UIPATH-OrganizationUnitId": String(folderId) } : {}),
  };
  const res = await safeFetch(orchUrl(path), { ...init, headers, cache: "no-store" });
  const text = await res.text();
  if (!res.ok) {
    let detail = text.slice(0, 300);
    try {
      detail = JSON.parse(text).message ?? detail;
    } catch {}
    throw new UiPathError(`Orchestrator returned ${res.status}: ${detail}`);
  }
  return (text ? JSON.parse(text) : {}) as T;
}

let folderCache: number | null = null;
let releaseCache: string | null = null;

async function getFolderId(): Promise<number> {
  if (folderCache) return folderCache;
  const name = env("UIPATH_FOLDER", "Shared");
  const data = await orch<{ value: { Id: number }[] }>(
    `/odata/Folders?$filter=${encodeURIComponent(`FullyQualifiedName eq ${odataString(name)}`)}&$select=Id`,
  );
  if (!data.value?.length) {
    throw new UiPathError(`Folder "${name}" not found, or the external app has no access to it.`);
  }
  folderCache = data.value[0].Id;
  return folderCache;
}

async function getReleaseKey(folderId: number): Promise<string> {
  if (releaseCache) return releaseCache;
  const name = env("UIPATH_PROCESS_NAME");
  const data = await orch<{ value: { Key: string }[] }>(
    `/odata/Releases?$filter=${encodeURIComponent(`Name eq ${odataString(name)}`)}&$select=Key`,
    {},
    folderId,
  );
  if (!data.value?.length) {
    throw new UiPathError(`Process "${name}" not found in that folder. Copy the exact name from Orchestrator > Processes.`);
  }
  releaseCache = data.value[0].Key;
  return releaseCache;
}

export interface EvaluationInput {
  tenderRef: string;
  pointSystem: string;
  bidsJson: string;
  consultEmail: string;
}

export async function startEvaluation(input: EvaluationInput): Promise<number> {
  const folderId = await getFolderId();
  const releaseKey = await getReleaseKey(folderId);
  const runtimeType = process.env.UIPATH_RUNTIME_TYPE?.trim();
  const data = await orch<{ value: { Id: number }[] }>(
    "/odata/Jobs/UiPath.Server.Configuration.OData.StartJobs",
    {
      method: "POST",
      body: JSON.stringify({
        startInfo: {
          ReleaseKey: releaseKey,
          Strategy: "ModernJobsCount",
          JobsCount: 1,
          InputArguments: JSON.stringify(input),
          ...(runtimeType ? { RuntimeType: runtimeType } : {}),
        },
      }),
    },
    folderId,
  );
  const id = data.value?.[0]?.Id;
  if (!id) throw new UiPathError("Orchestrator did not return a job ID.");
  return id;
}

export interface JobStatus {
  id: number;
  state: string;
  info: string | null;
  startTime: string | null;
  endTime: string | null;
}

export async function getJob(id: number): Promise<JobStatus> {
  const folderId = await getFolderId();
  const j = await orch<{ Id: number; State: string; Info: string | null; StartTime: string | null; EndTime: string | null }>(
    `/odata/Jobs(${id})?$select=Id,State,Info,StartTime,EndTime`,
    {},
    folderId,
  );
  return { id: j.Id, state: j.State, info: j.Info, startTime: j.StartTime, endTime: j.EndTime };
}
