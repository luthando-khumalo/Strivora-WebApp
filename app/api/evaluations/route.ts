import { NextResponse } from "next/server";
import { startEvaluation, UiPathError } from "@/lib/uipath";
import { validateEvaluation } from "@/lib/validate";
import { publicError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The submission could not be read. Please try again." }, { status: 400 });
  }

  const v = validateEvaluation(body);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });

  try {
    const { tenderRef, pointSystem, consultEmail, bids } = v.value;
    // These names must match the Manual trigger's input arguments in the UiPath flow.
    const jobId = await startEvaluation({ tenderRef, pointSystem, consultEmail, bidsJson: JSON.stringify(bids) });
    return NextResponse.json({ jobId });
  } catch (e) {
    console.error("startEvaluation failed:", e);
    const status = e instanceof UiPathError ? e.status : 500;
    return NextResponse.json({ error: publicError(e, "The evaluation could not be submitted.") }, { status });
  }
}
