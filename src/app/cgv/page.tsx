import React from 'react';

const CGVPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Conditions Générales de Vente (CGV)</h1>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Article 1 : Objet</h2>
        <p>
          Les présentes Conditions Générales de Vente (CGV) régissent les relations contractuelles
          entre [Nom de votre entreprise] et le client, dans le cadre de la vente de [type de produits ou services].
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Article 2 : Commandes</h2>
        <p>
          Le client peut passer commande sur le site internet [adresse de votre site]. Le processus
          de commande comprend différentes étapes. La validation de la commande par le client
          vaut acceptation des présentes CGV.
        </p>
        {/* Add more details about the ordering process */}
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Article 3 : Prix</h2>
        <p>
          Les prix des produits ou services sont indiqués en [devise] toutes taxes comprises (TTC).
          [Nom de votre entreprise] se réserve le droit de modifier ses prix à tout moment,
          étant entendu que le prix figurant au catalogue le jour de la commande sera le seul applicable au client.
        </p>
        {/* Add details about payment methods, shipping costs, etc. */}
      </section>

      {/* Add more articles for other relevant sections like:
          - Article 4: Livraison
          - Article 5: Droit de rétractation
          - Article 6: Garanties
          - Article 7: Responsabilité
          - Article 8: Données personnelles
          - Article 9: Droit applicable et litiges
      */}

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Article X : Modifications des CGV</h2>
        <p>
          [Nom de votre entreprise] se réserve le droit de modifier les présentes CGV à tout moment.
          Les CGV applicables sont celles en vigueur à la date de la commande.
        </p>
      </section>
    </div>
  );
};

export default CGVPage;