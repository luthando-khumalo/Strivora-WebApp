// Evaluation register kept in this browser only (a convenience list of evaluations started here).
export interface RegisterEntry {
  jobId: number;
  tenderRef: string;
  email: string;
  bids: number;
  leader: string | null;
  submittedAt: string;
}

const KEY = "strivora.register.v1";

export function readRegister(): RegisterEntry[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as RegisterEntry[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addToRegister(entry: RegisterEntry) {
  try {
    const list = [entry, ...readRegister().filter((e) => e.jobId !== entry.jobId)].slice(0, 50);
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable: the register is a convenience only */
  }
}
