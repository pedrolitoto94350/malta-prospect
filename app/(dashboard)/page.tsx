import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Briefcase, 
  Search, 
  FileText, 
  TrendingUp,
  Plus,
  ArrowRight
} from "lucide-react"
import Link from "next/link"
import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { formatCurrency, formatDate } from "@/lib/utils"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect("/login")
  }
  
  // Récupération des statistiques
  const [
    clientsCount,
    projectsCount,
    prospectsCount,
    invoicesCount,
    recentInvoices,
    recentProjects
  ] = await Promise.all([
    prisma.client.count({
      where: { userId: session.user.id }
    }),
    prisma.project.count({
      where: { userId: session.user.id }
    }),
    prisma.prospect.count({
      where: { userId: session.user.id }
    }),
    prisma.invoice.count({
      where: { userId: session.user.id }
    }),
    prisma.invoice.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { client: true }
    }),
    prisma.project.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { client: true }
    })
  ])
  
  // Calcul du chiffre d'affaires
  const totalRevenue = await prisma.invoice.aggregate({
    where: { 
      userId: session.user.id,
      status: 'paid'
    },
    _sum: { totalAmount: true }
  })
  
  const stats = [
    {
      title: "Clients",
      value: clientsCount,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      href: "/clients"
    },
    {
      title: "Projets",
      value: projectsCount,
      icon: Briefcase,
      color: "text-green-600",
      bgColor: "bg-green-100",
      href: "/projects"
    },
    {
      title: "Prospects",
      value: prospectsCount,
      icon: Search,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      href: "/prospects"
    },
    {
      title: "Factures",
      value: invoicesCount,
      icon: FileText,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      href: "/invoices"
    },
  ]
  
  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-gray-600">
            Bienvenue dans votre espace MaltaProspect
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/clients/new">
              <Plus className="mr-2 h-4 w-4" />
              Nouveau client
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/prospects/new">
              <Plus className="mr-2 h-4 w-4" />
              Nouveau prospect
            </Link>
          </Button>
        </div>
      </div>
      
      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              <Button variant="ghost" size="sm" className="w-full mt-4" asChild>
                <Link href={stat.href}>
                  Voir tous <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Chiffre d'affaires */}
      <Card>
        <CardHeader>
          <CardTitle>Chiffre d'affaires</CardTitle>
          <CardDescription>
            Total des factures payées
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <p className="text-3xl font-bold">
                {formatCurrency(totalRevenue._sum.totalAmount?.toNumber() || 0)}
              </p>
              <p className="text-sm text-gray-600">Revenu total</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Projets récents */}
        <Card>
          <CardHeader>
            <CardTitle>Projets récents</CardTitle>
            <CardDescription>
              Derniers projets créés
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProjects.length > 0 ? (
                recentProjects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{project.name}</p>
                      <p className="text-sm text-gray-600">
                        {project.client?.name || "Client inconnu"}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        project.status === 'live' ? 'bg-green-100 text-green-800' :
                        project.status === 'deployed' ? 'bg-blue-100 text-blue-800' :
                        project.status === 'generating' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {project.status}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(project.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Aucun projet pour le moment
                </p>
              )}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link href="/projects">
                Voir tous les projets
              </Link>
            </Button>
          </CardContent>
        </Card>
        
        {/* Factures récentes */}
        <Card>
          <CardHeader>
            <CardTitle>Factures récentes</CardTitle>
            <CardDescription>
              Dernières factures générées
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentInvoices.length > 0 ? (
                recentInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-sm text-gray-600">
                        {invoice.client?.name || "Client inconnu"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {formatCurrency(invoice.totalAmount.toNumber())}
                      </p>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                        invoice.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Aucune facture pour le moment
                </p>
              )}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link href="/invoices">
                Voir toutes les factures
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
      
      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>
            Accédez rapidement aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button className="w-full justify-start" variant="outline" asChild>
              <Link href="/clients/new">
                <Users className="mr-2 h-4 w-4" />
                Ajouter un client
              </Link>
            </Button>
            <Button className="w-full justify-start" variant="outline" asChild>
              <Link href="/projects/new">
                <Briefcase className="mr-2 h-4 w-4" />
                Créer un projet
              </Link>
            </Button>
            <Button className="w-full justify-start" variant="outline" asChild>
              <Link href="/prospects/import">
                <Search className="mr-2 h-4 w-4" />
                Importer des prospects
              </Link>
            </Button>
            <Button className="w-full justify-start" variant="outline" asChild>
              <Link href="/invoices/new">
                <FileText className="mr-2 h-4 w-4" />
                Générer une facture
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}