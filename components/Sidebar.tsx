"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IconInfo, IconPen, IconPlus, IconRegister, IconSignOut } from "./Icons";

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/login", { method: "DELETE" }).catch(() => {});
    router.push("/login");
    router.refresh();
  }

  const onRegister = path === "/evaluations" || (path.startsWith("/evaluations/") && path !== "/evaluations/new");

  return (
    <aside className="side">
      <Link href="/" className="side-brand" aria-label="Strivora home">
        <img className="mark" src="/brand/mark.png" alt="" />
        <img className="word" src="/brand/wordmark.png" alt="Strivora" />
      </Link>

      <div className="side-label">Bid evaluation</div>
      <nav className="nav">
        <Link href="/" className={path === "/" ? "active" : ""}>
          <IconPlus /> New evaluation
        </Link>
        <Link href="/evaluations" className={onRegister ? "active" : ""}>
          <IconRegister /> Evaluation register
        </Link>
      </nav>

      <div className="side-label" style={{ marginTop: 22 }}>After award</div>
      <nav className="nav">
        <Link href="/reviews" className={path.startsWith("/reviews") ? "active" : ""}>
          <IconPen /> Performance reviews
        </Link>
      </nav>

      <div className="side-label" style={{ marginTop: 22 }}>Strivora</div>
      <nav className="nav">
        <Link href="/about">
          <IconInfo /> About Strivora
        </Link>
      </nav>

      <div className="side-foot">
        <nav className="nav">
          <button type="button" onClick={signOut}>
            <IconSignOut /> Sign out
          </button>
        </nav>
        <p>Scoring in terms of the Preferential Procurement Regulations, 2022.</p>
      </div>
    </aside>
  );
}
