// What a consultant sees when the evaluation service fails. Technical details go to the server log,
// and are shown on screen only while STRIVORA_SHOW_ERRORS=true (useful during setup).
export function publicError(e: unknown, fallback: string): string {
  const detail = e instanceof Error ? e.message : String(e);
  if (process.env.STRIVORA_SHOW_ERRORS === "true") return `${fallback} (${detail})`;
  return `${fallback} If this continues, please contact Strivora.`;
}
