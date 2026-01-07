import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verifyToken } from "@/lib/auth"

const publicPaths = ["/login", "/register"]
const rolePaths = {
  system_admin: "/admin",
  store_owner: "/owner",
  normal_user: "/dashboard",
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get("token")?.value

  // Allow public paths
  if (publicPaths.some((path) => pathname.startsWith(path)) || pathname === "/") {
    return NextResponse.next()
  }

  // Check authentication
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  const payload = await verifyToken(token)
  if (!payload) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Role-based access control
  if (pathname.startsWith("/admin") && payload.role !== "system_admin") {
    return NextResponse.redirect(new URL(rolePaths[payload.role as keyof typeof rolePaths], request.url))
  }

  if (pathname.startsWith("/owner") && payload.role !== "store_owner") {
    return NextResponse.redirect(new URL(rolePaths[payload.role as keyof typeof rolePaths], request.url))
  }

  if (pathname.startsWith("/dashboard") && payload.role !== "normal_user") {
    return NextResponse.redirect(new URL(rolePaths[payload.role as keyof typeof rolePaths], request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
}
