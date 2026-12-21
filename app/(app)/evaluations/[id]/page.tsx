import EvaluationStatus from "@/components/EvaluationStatus";

export default async function EvaluationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string; email?: string }>;
}) {
  const { id } = await params;
  const { ref, email } = await searchParams;
  return <EvaluationStatus jobId={id} tenderRef={ref ?? ""} email={email ?? ""} />;
}
