import { NextResponse } from "next/server";
import { getJob, UiPathError } from "@/lib/uipath";
import { publicError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jobId = Number(id);
  if (!Number.isInteger(jobId) || jobId <= 0) {
    return NextResponse.json({ error: "Evaluation not found." }, { status: 404 });
  }
  try {
    const job = await getJob(jobId);
    // Technical detail (job.info) stays on the server side
    return NextResponse.json({ id: job.id, state: job.state, startTime: job.startTime, endTime: job.endTime });
  } catch (e) {
    console.error("getJob failed:", e);
    const status = e instanceof UiPathError ? e.status : 500;
    return NextResponse.json({ error: publicError(e, "The evaluation status is temporarily unavailable.") }, { status });
  }
}
