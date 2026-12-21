import type { Metadata } from "next";
import ReviewRecord from "@/components/ReviewRecord";

export const metadata: Metadata = { title: "Performance review" };

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReviewRecord id={id} />;
}
