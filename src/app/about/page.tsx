
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, Users, Zap, Search, ShieldCheck, Share2, LayoutDashboard, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Temporary logo component (should be shared if used across multiple pages)
const PassProLogo = () => (
  <div className="flex items-center gap-1.5">
    <svg width="32" height="32" viewBox="0 0 100 100" className="text-primary">
      <rect x="10" y="30" width="30" height="40" fill="currentColor"/>
      <rect x="45" y="30" width="10" height="10" fill="currentColor"/>
      <rect x="45" y="60" width="10" height="10" fill="currentColor"/>
      <path d="M60 30 H 90 V 70 H 60 Z M 65 35 V 65 M 77.5 35 V 65 M 65 50 H 77.5" stroke="currentColor" strokeWidth="5" fill="none"/>
    </svg>
    <span className="text-2xl font-bold text-foreground">PASS</span>
    <span className="text-2xl font-bold text-primary">PRO</span>
  </div>
);


export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="container mx-auto py-6 px-4 md:px-6">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
             <PassProLogo />
          </Link>
          <nav className="space-x-2 sm:space-x-4">
            <Button variant="ghost" asChild>
              <Link href="/buyer">Discover Events</Link>
            </Button>
             <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-md">
              <Link href="/login" className="flex items-center text-sm font-medium">
                <ArrowRight className="mr-1.5 h-4 w-4 transform rotate-180" /> Connexion
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-grow container mx-auto py-12 px-4 md:px-6">
        <section className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
            À Propos de PassPro
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Notre mission est de simplifier l&apos;ensemble du cycle de vie de la billetterie, en connectant directement les organisateurs d&apos;événements avec les participants de manière conviviale et efficace.
          </p>
        </section>

        <section className="mb-16">
            <div className="relative aspect-video max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl mb-12">
                <Image 
                    src="https://picsum.photos/seed/aboutpage/1200/675" 
                    alt="Diverse group of people enjoying an event"
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="diverse group event"
                />
            </div>
            <h3 className="text-3xl font-bold text-center text-foreground mb-8">Fonctionnalités Clés</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3">
                    <Search className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Découverte d&apos;Événements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Trouvez des concerts, festivals, événements sportifs et plus encore grâce à une recherche intuitive et des catégories claires.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3"> {/* Changed accent to primary for consistency */}
                    <ShieldCheck className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Achat de Billets Sécurisé</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Achetez vos billets en toute confiance grâce à notre passerelle de paiement sécurisée et confirmation instantanée.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3">
                    <Ticket className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Stockage Numérique des Billets</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Accédez à vos billets à tout moment, où que vous soyez, directement depuis votre compte. Fini les billets papier perdus.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3"> {/* Changed accent to primary */}
                    <Share2 className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Transfert de Billets Facile</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Transférez facilement et en toute sécurité vos billets à des amis ou à votre famille si vos plans changent.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3">
                    <LayoutDashboard className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Outils pour Organisateurs</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Gérez vos événements, suivez vos ventes et utilisez le scan de billets avec notre tableau de bord dédié aux promoteurs.
                  </p>
                </CardContent>
              </Card>
               <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3"> {/* Changed accent to primary */}
                    <Zap className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Expérience Utilisateur Optimale</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Une plateforme réactive au design soigné pour une expérience fluide sur tous les appareils.
                  </p>
                </CardContent>
              </Card>
            </div>
        </section>

        <section className="text-center py-12 bg-secondary/50 rounded-lg shadow-inner">
            <h3 className="text-3xl font-bold text-foreground mb-6">
                Rejoignez la Communauté PassPro
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                Que vous cherchiez votre prochaine expérience inoubliable ou que vous souhaitiez organiser un événement à guichets fermés, PassPro est votre partenaire idéal.
            </p>
            <div className="space-x-4">
                <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md">
                    <Link href="/buyer">
                        Explorer les Événements
                    </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="shadow-md">
                    <Link href="/promoter">
                        Devenir Promoteur
                    </Link>
                </Button>
            </div>
        </section>
      </main>

      <footer className="container mx-auto py-8 px-4 md:px-6 border-t mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} PassPro. Tous droits réservés.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link href="/about" className="text-muted-foreground hover:text-primary">À Propos</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Confidentialité</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Conditions</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
