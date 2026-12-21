import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About Strivora" };

const SERVICES = [
  ["Price and preference points", "Points for every responsive bid under the 80/20 or 90/10 system, based on the lowest acceptable tender."],
  ["Ranking", "Responsive bids ranked by total points. Non-responsive bids listed separately, each with its reason."],
  ["Matters for attention", "Equal points, abnormally low prices and outlier prices flagged for the reviewer, never resolved automatically."],
  ["Reviewer sign-off", "Every ranking is reviewed and signed off by a named person before anything is issued."],
  ["Evaluation report", "The signed-off result is issued by email, ready for the committee's documentation."],
  ["Contractor performance reviews", "A structured record of how the appointed contractor performed. Included at no extra cost for pilot clients."],
];

const STEPS = [
  ["Record the tender", "Tender number, preference point system and where the report should go."],
  ["Complete the bid register", "Each bid received at closing, with price, specific goals and responsiveness."],
  ["Review the preliminary scoring", "Points, ranking and matters for attention appear immediately."],
  ["Submit for evaluation", "The evaluation is scored formally and passed to a reviewer."],
  ["Receive the report", "Once signed off, the evaluation report is emailed to you."],
];

const POPIA = [
  ["Used only for your evaluation", "Information is processed only to carry out the evaluation you instruct."],
  ["Never sold or shared", "Never shared with other clients or bidders, and never used for marketing."],
  ["Restricted access", "Sign-in is required, and only Strivora's named reviewers can access an evaluation."],
  ["Secure handling", "Encrypted in transit and held with established cloud providers that encrypt stored data."],
  ["Cross-border processing disclosed", "Where service providers outside South Africa are used, section 72 conditions apply and are set out in our agreement."],
  ["Retention and deletion", "Kept only as long as the engagement requires, and deleted or returned on request."],
];

export default function AboutPage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <p className="eyebrow gold">About Strivora</p>
          <h1>Bid evaluations that are accurate, consistent and ready for adjudication.</h1>
          <p className="hero-lede">
            Strivora is a South African bid evaluation company. We help procurement consultants evaluate tenders faster,
            more consistently and with a complete record of every decision.
          </p>
          <div className="row-btns">
            <Link href="/login" className="btn btn-gold">Client sign-in</Link>
            <a href="#contact" className="btn btn-outline-light">Arrange a demonstration</a>
          </div>
          <p className="hero-note">Strivora does the calculating. People make the decisions.</p>
        </div>
      </section>

      <div className="pub-page">
        <section className="pub-section split">
          <div>
            <p className="eyebrow">Our story</p>
            <h2>Built on a simple principle: put the system in place first.</h2>
          </div>
          <div>
            <p>
              Strivora was founded in November 2026 by Luthando Khumalo and Mvelo Ninela. Luthando grew up around his
              family&apos;s construction business and saw how much time goes into working through tender documents by
              hand, and how a growing business is held back when its processes depend on paperwork.
            </p>
            <p>
              Mvelo, a construction project manager in Cape Town, brings practical knowledge of how construction projects
              are scoped, priced and delivered. Together they set out to give the people who evaluate tenders a tool as
              rigorous as the process it supports.
            </p>
          </div>
        </section>

        <section className="pub-section mv">
          <div className="mv-card">
            <p className="eyebrow">Mission</p>
            <p>To give procurement professionals evaluation results that are accurate, consistent and fully documented, in a fraction of the time.</p>
          </div>
          <div className="mv-card dark">
            <p className="eyebrow gold">Vision</p>
            <p>To be South Africa&apos;s most trusted name in bid evaluation, helping ensure every tender is awarded on a sound and transparent evaluation.</p>
          </div>
        </section>

        <section className="pub-section">
          <p className="eyebrow">Who we serve</p>
          <h2>For the people responsible for evaluating tenders</h2>
          <div className="tiles three">
            <div className="tile"><h3>Procurement consultants</h3><p>Evaluating tenders for municipalities, departments, state-owned entities and private clients.</p></div>
            <div className="tile"><h3>Evaluation committees</h3><p>Supply chain practitioners who need consistent scoring and a clear record for adjudication.</p></div>
            <div className="tile"><h3>Construction first</h3><p>Built around construction and infrastructure tenders, in Gauteng, the Western Cape and KwaZulu-Natal.</p></div>
          </div>
        </section>

        <section className="pub-section">
          <p className="eyebrow">What we do</p>
          <h2>Our service</h2>
          <div className="tiles">
            {SERVICES.map(([t, d]) => (
              <div className="tile" key={t}><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </section>

        <section className="pub-section">
          <p className="eyebrow">How it works</p>
          <h2>Five steps, in the order you already work</h2>
          <ol className="steps-row">
            {STEPS.map(([t, d], i) => (
              <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </section>

        <section className="pub-section split">
          <div>
            <p className="eyebrow">Accuracy and quality</p>
            <h2>Tested against the hand calculation, every time</h2>
          </div>
          <ul className="checks">
            <li>Points must match a manual calculation exactly, to two decimal places.</li>
            <li>Every matter that could affect responsiveness is raised for the reviewer.</li>
            <li>New features are tested on closed tenders with known outcomes first.</li>
            <li>The full set of test cases runs again whenever scoring is updated.</li>
          </ul>
        </section>

        <section className="pub-section">
          <p className="eyebrow">Leadership</p>
          <h2>Owned and run by its two co-founders</h2>
          <div className="tiles two">
            <div className="tile person">
              <h3>Mvelo Ninela</h3>
              <p className="role">Chief Executive Officer · Co-founder and Director</p>
              <p>Construction project manager in Cape Town. Leads Strivora&apos;s direction and Western Cape client relationships, and reviews evaluations from a construction perspective.</p>
            </div>
            <div className="tile person">
              <h3>Luthando Khumalo</h3>
              <p className="role">Chief Operating Officer · Founder and Director</p>
              <p>Based in KwaZulu-Natal. Leads daily operations and the evaluation platform, and looks after clients in Gauteng and KwaZulu-Natal.</p>
            </div>
          </div>
        </section>

        <section className="pub-section">
          <p className="eyebrow">Protecting your information</p>
          <h2>Handled in line with POPIA</h2>
          <div className="tiles three">
            {POPIA.map(([t, d]) => (
              <div className="tile" key={t}><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </section>

        <section className="pub-section cta" id="contact">
          <div>
            <h2>See it on one of your own closed tenders</h2>
            <p>We will evaluate it alongside your original result so you can compare the two. Pilot clients receive contractor performance reviews at no extra cost.</p>
          </div>
          <div className="cta-contact">
            <b>Luthando Khumalo</b>
            <span>Founder, Director and COO</span>
            <a href="tel:+27673735783">067 373 5783</a>
            <a href="mailto:digitalpartnerstrivora@gmail.com">digitalpartnerstrivora@gmail.com</a>
          </div>
        </section>
      </div>
    </main>
  );
}
