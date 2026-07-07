import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isAuthRoute = req.nextUrl.pathname.startsWith("/login");
  const isApiAuthRoute = req.nextUrl.pathname.startsWith("/api/auth");
  const isSetupRoute = req.nextUrl.pathname.startsWith("/setup");

  if (isApiAuthRoute || isSetupRoute) return NextResponse.next();

  if (isAuthRoute) {
    if (isLoggedIn) return NextResponse.redirect(new URL("/", req.nextUrl));
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Exclude public brand assets and any file with an extension (png/jpg/svg/...)
  // so static assets are served without being caught by the auth redirect.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|.*\\.[^/]+$).*)"],
};
