// Pilot access control: one shared access code. The cookie stores a hash, never the code itself.
// Replace with per-user accounts (e.g. Clerk or Supabase Auth) before onboarding several clients.
export const COOKIE = "strivora_access";

export async function accessToken(code: string): Promise<string> {
  const bytes = new TextEncoder().encode(`strivora:${code}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
