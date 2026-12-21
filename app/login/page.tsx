import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="auth">
      <section className="auth-brand">
        <img src="/brand/logo.png" alt="Strivora" />
        <div>
          <p className="quote">
            Bid evaluations that are <b>accurate</b>, <b>consistent</b> and <b>ready for adjudication</b>.
          </p>
          <ul className="pts">
            <li>80/20 and 90/10 preference point systems</li>
            <li>Responsiveness recorded with reasons</li>
            <li>Every evaluation signed off by a reviewer</li>
          </ul>
        </div>
        <footer>© Strivora · <a href="/about" style={{ color: "inherit" }}>About Strivora</a></footer>
      </section>

      <section className="auth-form">
        <div className="auth-card">
          <p className="eyebrow">Client portal</p>
          <h1>Sign in</h1>
          <p className="lede">Use the access code issued to your firm.</p>
          <form method="post" action="/api/login">
            <div className="field">
              <label htmlFor="code">Access code</label>
              <input className="input" id="code" name="code" type="password" autoComplete="current-password" required autoFocus />
            </div>
            <button className="btn btn-primary btn-block" type="submit">Sign in</button>
            {error && (
              <div className="notice err" role="alert" style={{ marginTop: 0 }}>
                That access code is not recognised. Please check it and try again.
              </div>
            )}
          </form>
          <p className="legal">Need access? Contact Strivora to have an access code issued to your firm.</p>
        </div>
      </section>
    </div>
  );
}
