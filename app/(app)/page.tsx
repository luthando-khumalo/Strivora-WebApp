import EvaluationForm from "@/components/EvaluationForm";

export default function NewEvaluationPage() {
  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">New evaluation</p>
          <h1>Bid evaluation</h1>
          <p className="lede">
            Record the tender particulars and the bids received at closing. Strivora calculates price and preference
            points, ranks the responsive bids and issues the evaluation report once it has been signed off.
          </p>
        </div>
      </header>
      <EvaluationForm />
    </>
  );
}
