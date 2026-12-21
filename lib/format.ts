// South African number formatting: R 1 000 000,00
export const rand = (n: number) =>
  "R " + n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const pts = (n: number) => n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Accepts "1 000 000,00", "1,000,000.00", "R1000000" or "1000000.5". Returns NaN if unreadable. */
export function parseAmount(raw: string): number {
  let s = raw.replace(/[R\s ]/gi, "");
  if (!s) return NaN;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    // Whichever comes last is the decimal separator
    s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma > -1) {
    // "1000,50" -> decimal comma; "1,000,000" -> thousands separators
    s = /,\d{1,2}$/.test(s) && (s.match(/,/g) ?? []).length === 1 ? s.replace(",", ".") : s.replace(/,/g, "");
  }
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

export function formatAmountInput(raw: string): string {
  const n = parseAmount(raw);
  return Number.isFinite(n) ? n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : raw;
}
