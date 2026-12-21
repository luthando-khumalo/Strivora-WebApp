import type { Metadata } from "next";
import EvaluationRegister from "@/components/EvaluationRegister";

export const metadata: Metadata = { title: "Evaluation register" };

export default function RegisterPage() {
  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Evaluation register</p>
          <h1>Your evaluations</h1>
          <p className="lede">Evaluations submitted from this device, most recent first.</p>
        </div>
      </header>
      <EvaluationRegister />
    </>
  );
}
