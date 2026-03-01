import React from 'react';
import RevealOnScroll from '../components/RevealOnScroll';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <RevealOnScroll>
        <h2 className="text-4xl font-bold text-center text-indigo-700 mb-10 mt-6">
          À Propos de Paper<span className="text-gray-800">PRO</span>
        </h2>
        <p className="text-center text-lg text-gray-700 mb-12 max-w-3xl mx-auto">
          Découvrez notre passion pour l'art du papier et l'artisanat derrière chaque accordéon que nous créons.
        </p>
      </RevealOnScroll>

      <div className="bg-white p-8 rounded-lg shadow-lg space-y-8">
        <section>
          <RevealOnScroll delay={100}>
            <h3 className="text-3xl font-semibold text-gray-800 mb-4">Notre Histoire</h3>
            <p className="text-lg text-gray-700 leading-relaxed">
              PaperPRO est née d'une vision simple : transformer la modeste feuille de papier en une forme d'art élégante et durable. Fondée il y a plus de dix ans par un groupe d'artisans passionnés, notre entreprise s'est dédiée à la création d'accordéons en papier, chacun étant une célébration de la texture, du pliage et de la couleur. Ce qui a commencé comme un petit atelier est aujourd'hui une référence pour les objets d'art en papier uniques.
            </p>
          </RevealOnScroll>
        </section>

        <section>
          <RevealOnScroll delay={200}>
            <h3 className="text-3xl font-semibold text-gray-800 mb-4">Notre Mission</h3>
            <p className="text-lg text-gray-700 leading-relaxed">
              Notre mission est d'apporter la beauté et la poésie du papier dans les foyers et les cœurs de nos clients. Nous nous engageons à produire des accordéons en papier de la plus haute qualité, en utilisant des techniques artisanales traditionnelles associées à des designs contemporains. Nous croyons que chaque objet a une histoire à raconter et nous sommes fiers de créer des pièces qui inspirent la joie, la curiosité et l'émerveillement.
            </p>
          </RevealOnScroll>
        </section>

        <section>
          <RevealOnScroll delay={300}>
            <h3 className="text-3xl font-semibold text-gray-800 mb-4">Notre Artisanat</h3>
            <p className="text-lg text-gray-700 leading-relaxed">
              Chaque accordéon PaperPRO est le fruit d'un travail minutieux et d'une attention aux détails inégalée. Nous sélectionnons les meilleurs papiers, allant des textures lisses aux grains riches, et utilisons des pigments respectueux de l'environnement pour nos couleurs. Le processus de pliage, de découpe et d'assemblage est entièrement réalisé à la main par nos artisans experts, garantissant que chaque pièce est non seulement belle, mais aussi résistante et durable.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed mt-4">
              Nous sommes fiers de perpétuer un savoir-faire artisanal tout en explorant de nouvelles avenues créatives, comme la personnalisation de vos accordéons grâce à notre outil de conception assistée par IA.
            </p>
          </RevealOnScroll>
        </section>

        <section className="text-center pt-8 border-t border-gray-100">
          <RevealOnScroll delay={400}>
            <p className="text-xl font-bold text-indigo-700">
              Rejoignez la communauté PaperPRO et laissez-vous transporter par la magie du papier.
            </p>
          </RevealOnScroll>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;