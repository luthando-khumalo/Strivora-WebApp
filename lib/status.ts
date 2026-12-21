// How evaluation progress is described to consultants (mapped from the underlying job state).
export type Stage = { label: string; tone: "ok" | "wait" | "err" | ""; step: number; final: boolean; live: boolean };

export function stageOf(state: string | undefined): Stage {
  switch (state) {
    case "Pending":
      return { label: "Submitted", tone: "wait", step: 1, final: false, live: true };
    case "Running":
    case "Resumed":
      return { label: "Scoring in progress", tone: "wait", step: 2, final: false, live: true };
    case "Suspended":
      return { label: "Awaiting sign-off", tone: "wait", step: 3, final: false, live: true };
    case "Successful":
      return { label: "Completed", tone: "ok", step: 5, final: true, live: false };
    case "Faulted":
      return { label: "Not completed", tone: "err", step: 0, final: true, live: false };
    case "Stopped":
    case "Stopping":
    case "Terminating":
      return { label: "Withdrawn", tone: "err", step: 0, final: true, live: false };
    case undefined:
      return { label: "Checking…", tone: "", step: 0, final: false, live: true };
    default:
      return { label: state, tone: "", step: 1, final: false, live: true };
  }
}
