import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pub">
      <header className="pub-bar">
        <Link href="/about" className="side-brand" aria-label="Strivora">
          <img className="mark" src="/brand/mark.png" alt="" />
          <img className="word" src="/brand/wordmark.png" alt="Strivora" />
        </Link>
        <Link href="/login" className="btn btn-gold btn-sm">Client sign-in</Link>
      </header>
      {children}
      <footer className="pub-foot">© Strivora · Bid evaluation for procurement professionals</footer>
    </div>
  );
}
