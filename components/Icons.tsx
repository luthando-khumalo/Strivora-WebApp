// Small inline icon set (stroke icons, inherit currentColor).
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const IconPlus = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);
export const IconRegister = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>
);
export const IconSignOut = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" /></svg>
);
export const IconTrash = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);
export const IconCheck = () => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.4} aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const IconAlert = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
);
export const IconInfo = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
);
export const IconDoc = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>
);
export const IconScale = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M12 4v16M7 20h10M5 8h14M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z" /></svg>
);
export const IconPen = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
);
export const IconMail = () => (
  <svg viewBox="0 0 24 24" {...base} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
);
