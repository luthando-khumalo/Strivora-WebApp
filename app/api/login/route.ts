import { NextResponse } from "next/server";
import { accessToken, COOKIE } from "@/lib/access";

export async function POST(req: Request) {
  const form = await req.formData();
  const code = String(form.get("code") ?? "");
  const expected = process.env.STRIVORA_ACCESS_CODE ?? "";
  const url = new URL(req.url);

  if (!expected || code !== expected) {
    return NextResponse.redirect(new URL("/login?error=1", url), 303);
  }
  const res = NextResponse.redirect(new URL("/", url), 303);
  res.cookies.set(COOKIE, await accessToken(expected), {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE(req: Request) {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
