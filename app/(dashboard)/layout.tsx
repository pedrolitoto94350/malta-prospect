import { Sidebar } from "@/components/shared/sidebar"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect("/login")
  }
  
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar fixe */}
      <Sidebar user={session.user} />
      
      {/* Contenu principal */}
      <main className="content-width flex-1 p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  )
}