import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { parseRegistrationPreviewTheme } from "@/lib/registration-preview-theme";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/registration-preview") {
    const theme = request.nextUrl.searchParams.get("theme") ?? "";
    if (!parseRegistrationPreviewTheme(theme)) {
      return new NextResponse("This template preview is unavailable.", { status: 400 });
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-registration-preview-theme", theme);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const token = request.cookies.get("token");

  if (!token?.value && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/registration-preview"],
};
