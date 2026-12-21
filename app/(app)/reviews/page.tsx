import type { Metadata } from "next";
import Link from "next/link";
import ReviewList from "@/components/ReviewList";
import { IconPlus } from "@/components/Icons";

export const metadata: Metadata = { title: "Performance reviews" };

export default function ReviewsPage() {
  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Performance reviews</p>
          <h1>Contractor performance</h1>
          <p className="lede">
            A structured record of how appointed contractors performed on the contract, built from your own assessment.
            Useful for future evaluations, references and close-out reports.
          </p>
        </div>
        <Link href="/reviews/new" className="btn btn-primary"><IconPlus /> New review</Link>
      </header>
      <ReviewList />
    </>
  );
}
