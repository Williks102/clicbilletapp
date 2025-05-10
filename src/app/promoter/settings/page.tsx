<Input id=\"password\" type=\"password\" placeholder=\"••••••••\" />

"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings, UserCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PromoterSettingsPage() {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Settings className="mr-3 h-6 w-6 text-primary" />
            Paramètres du Compte
          </CardTitle>
          <CardDescription>
            Gérez votre profil de promoteur et les préférences de votre compte. Cette fonctionnalité est actuellement en développement.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 max-w-lg mx-auto py-8">
            <div className="space-y-4">
                <div>
                    <Label htmlFor="promoterName">Nom du Promoteur</Label>
                    <Input id="promoterName" defaultValue="Alice Promoteur d'Événements" disabled />
                </div>
                 <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="alice@events.com" disabled />
                </div>
                 <div>
                    <Label htmlFor="password">Nouveau Mot de Passe</Label>
                    <Input id="password" type="password" placeholder="••••••••" />
                     <p className="text-xs text-muted-foreground mt-1">Les changements de mot de passe ne sont pas fonctionnels dans cette démo.</p>
                </div>
            </div>
          
            <div className="text-center py-6">
                <UserCircle className="h-20 w-20 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-lg font-semibold mb-1">Personnalisation du Profil Bientôt Disponible</h2>
                <p className="text-muted-foreground mb-4 text-sm">
                    Vous pourrez bientôt mettre à jour votre photo de profil, les détails de votre entreprise et plus encore.
                </p>
            </div>

          <Button asChild className="w-full">
            <Link href="/promoter">Retour au Tableau de Bord</Link>
          </Button>
           <Button variant="secondary" className="w-full" disabled>Enregistrer les Modifications (Désactivé)</Button>
        </CardContent>
      </Card>
    </div>
  );
}
