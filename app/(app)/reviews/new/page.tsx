import type { Metadata } from "next";
import ReviewForm from "@/components/ReviewForm";

export const metadata: Metadata = { title: "New performance review" };

export default function NewReviewPage() {
  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Performance reviews</p>
          <h1>Contractor performance review</h1>
          <p className="lede">
            Assess how the successful bidder performed on the contract. Rate each criterion from the contract records,
            give reasons for any low rating, and issue the review as a signed record.
          </p>
        </div>
      </header>
      <ReviewForm />
    </>
  );
}
