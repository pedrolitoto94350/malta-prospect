import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    // Récupère le token de session
    const token = req.nextauth.token
    
    // Si pas de token, redirige vers login
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url))
    }
    
    // Toutes les routes protégées passent ici
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
)

// Configuration des routes protégées
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/clients/:path*",
    "/projects/:path*",
    "/prospects/:path*",
    "/invoices/:path*",
    "/settings/:path*",
  ],
}