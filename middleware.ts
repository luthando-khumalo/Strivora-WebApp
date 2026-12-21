import { NextResponse, type NextRequest } from "next/server";
import { accessToken, COOKIE } from "@/lib/access";

export async function middleware(req: NextRequest) {
  const code = process.env.STRIVORA_ACCESS_CODE;
  if (!code) {
    // Fail closed: without an access code configured, nobody gets in.
    return new NextResponse("Strivora is not configured: set STRIVORA_ACCESS_CODE.", { status: 503 });
  }
  const cookie = req.cookies.get(COOKIE)?.value;
  if (cookie && cookie === (await accessToken(code))) return NextResponse.next();

  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  matcher: ["/((?!login|about|api/login|brand/|icon.png|_next/static|_next/image|favicon.ico).*)"],
};
