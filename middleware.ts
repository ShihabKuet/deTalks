// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Admin routes require write access
    if (pathname.startsWith("/admin")) {
      const allowedRoles = ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"];
      if (!token || !allowedRoles.includes(token.role as string)) {
        return NextResponse.redirect(
          new URL(`/auth/signin?callbackUrl=${encodeURIComponent(pathname)}`, req.url)
        );
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow all public routes through; middleware function above handles admin check
        const pathname = req.nextUrl.pathname;
        if (!pathname.startsWith("/admin")) return true;
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
