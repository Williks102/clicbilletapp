import React from 'react';

const ConfidentialityPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Politique de Confidentialité</h1>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">1. Collecte des Informations Personnelles</h2>
        <p className="text-gray-700 mb-4">
          Nous collectons des informations personnelles lorsque vous utilisez notre site web, notamment lorsque vous vous inscrivez, passez une commande ou remplissez un formulaire. Les informations collectées peuvent inclure votre nom, adresse e-mail, adresse postale, numéro de téléphone, informations de paiement, etc.
        </p>
        <p className="text-gray-700">
          Nous collectons également des informations non personnelles, telles que votre adresse IP, le type de navigateur que vous utilisez, les pages que vous visitez sur notre site, et la durée de votre visite. Ces informations sont collectées à l'aide de cookies et d'autres technologies de suivi.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">2. Utilisation des Informations Personnelles</h2>
        <p className="text-gray-700">
          Nous utilisons les informations personnelles que nous collectons pour fournir et améliorer nos services, traiter vos commandes, communiquer avec vous, personnaliser votre expérience sur notre site, et à des fins de marketing (si vous y avez consenti).
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">3. Partage des Informations Personnelles</h2>
        <p className="text-gray-700">
          Nous ne vendons, n'échangeons ni ne louons vos informations personnelles à des tiers. Nous pouvons partager vos informations avec des prestataires de services tiers qui nous aident à exploiter notre site web, à mener nos activités ou à vous servir, à condition que ces parties acceptent de garder ces informations confidentielles. Nous pouvons également divulguer vos informations lorsque nous pensons que la divulgation est appropriée pour se conformer à la loi, faire respecter les politiques de notre site, ou protéger nos droits, notre propriété ou notre sécurité ou ceux d'autres personnes.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">4. Sécurité des Informations</h2>
        <p className="text-gray-700">
          Nous mettons en œuvre une variété de mesures de sécurité pour maintenir la sécurité de vos informations personnelles lorsque vous passez une commande ou soumettez vos informations personnelles.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">5. Vos Droits</h2>
        <p className="text-gray-700">
          Conformément à la législation en vigueur, vous avez le droit d'accéder à vos informations personnelles, de les rectifier, de les supprimer, de limiter leur traitement, de vous opposer à leur traitement, et le droit à la portabilité des données. Pour exercer ces droits, veuillez nous contacter à l'adresse indiquée dans la section "Contact".
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">6. Modifications de la Politique de Confidentialité</h2>
        <p className="text-gray-700">
          Nous nous réservons le droit de modifier cette politique de confidentialité à tout moment. Les modifications prendront effet immédiatement après leur publication sur notre site web.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">7. Contact</h2>
        <p className="text-gray-700">
          Si vous avez des questions concernant cette politique de confidentialité, vous pouvez nous contacter en utilisant les informations fournies sur notre page de contact.
        </p>
      </section>
    </div>
  );
};

export default ConfidentialityPage;