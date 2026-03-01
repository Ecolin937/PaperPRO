import React, { useState } from 'react';
import Button from '../components/Button';
import ProductCard from '../components/ProductCard';
import ProductDetailsModal from '../components/ProductDetailsModal';
import SubscriptionModal from '../components/SubscriptionModal';
import RevealOnScroll from '../components/RevealOnScroll';
import { Page, Product, ProductOptions, MemberTier, User, SiteConfig } from '../types';

interface HomePageProps {
  onNavigate: (page: Page) => void;
  onAddToCart: (product: Product, options: ProductOptions, finalPrice: number) => void;
  onOpenTheme: () => void;
  onNewSubscriptionRequest: (data: { firstName: string, lastName: string, email: string, phone: string, plan: 'PREMIUM' | 'VIP+' }) => void;
  userTier: MemberTier;
  user: User | null;
  onOpenAuth: () => void;
  siteConfig: SiteConfig; // Nouvelle prop
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate, onAddToCart, onOpenTheme, onNewSubscriptionRequest, userTier, user, onOpenAuth, siteConfig }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);
  
  const handleSubscribe = (plan: string) => {
    if (!user) {
        alert("Veuillez vous connecter ou créer un compte pour souscrire à un abonnement.");
        onOpenAuth();
        return;
    }
    setSubscriptionPlan(plan);
  };

  const scrollToSubscriptions = () => {
    const element = document.getElementById('abonnements');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Logique pour déterminer l'état des boutons
  const isPremiumOrHigher = userTier === 'PREMIUM' || userTier === 'VIP+';
  const isVip = userTier === 'VIP+';

  return (
    <div className="min-h-[calc(100vh-16rem)] flex flex-col">
      {/* Banner Soldes Dynamique */}
      {siteConfig.showHeroBanner && (
        <div className="bg-red-600 text-white py-3 text-center overflow-hidden relative shadow-lg z-10">
          <div className="animate-pulse font-black text-sm md:text-base tracking-widest uppercase">
            {siteConfig.heroBannerText}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative bg-indigo-950 text-white py-24 px-4 md:px-8 text-center flex items-center justify-center overflow-hidden transition-colors duration-700">
        
        {/* Boutons flottants absolus dans la bannière (Personnaliser et Arcade) */}
        <div className="absolute top-4 right-4 z-30 flex gap-2"> 
           <button 
             onClick={onOpenTheme}
             className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2 border border-white/20 transition-all hover:scale-105"
           >
             <span>🎨</span> Personnaliser le style
           </button>
        </div>

        <div className="max-w-4xl mx-auto z-10">
          <RevealOnScroll>
            <h2 className="text-7xl md:text-8xl font-black leading-none mb-6 tracking-tighter italic" dangerouslySetInnerHTML={{__html: siteConfig.heroTitle}}>
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={200}>
            <p className="text-2xl md:text-3xl font-light mb-12 opacity-80 tracking-wide max-w-2xl mx-auto whitespace-pre-line">
              {siteConfig.heroSubtitle}
            </p>
          </RevealOnScroll>
          <RevealOnScroll delay={300}>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 flex-wrap">
              {/* Boutons Standards */}
              <Button size="lg" onClick={() => onNavigate(Page.Shop)} className="w-full sm:w-auto px-10 py-5 shadow-2xl hover:scale-105 transform transition font-black text-xl">
                Accéder à la Boutique
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate(Page.Custom)} className="w-full sm:w-auto border-2 border-white/30 text-white hover:bg-white hover:text-indigo-950 transition px-10 py-5 font-black text-xl">
                Sur-Mesure
              </Button>
              
              {/* Boutons Personnalisés (Ajoutés via l'Éditeur) */}
              {siteConfig.customButtons.map((btn) => (
                 <Button 
                   key={btn.id}
                   size="lg" 
                   variant={btn.style}
                   onClick={() => window.open(btn.url, '_blank')}
                   className={`w-full sm:w-auto px-8 py-5 font-bold text-lg hover:scale-105 transform transition ${btn.style === 'outline' ? 'border-2 border-white text-white hover:bg-white hover:text-black' : ''}`}
                 >
                   {btn.label}
                 </Button>
              ))}

              <Button size="lg" variant="ghost" onClick={scrollToSubscriptions} className="w-full sm:w-auto text-yellow-300 hover:text-yellow-100 hover:bg-white/5 transition px-8 py-5 font-bold text-lg border border-yellow-300/30">
                Nos Abonnements 👑
              </Button>
            </div>
          </RevealOnScroll>
        </div>
        
        {/* Abstract background shapes */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[60%] bg-indigo-500 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[70%] bg-purple-500 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '4s'}}></div>
        </div>
      </section>

      {/* ABONNEMENTS Section */}
      <section id="abonnements" className="py-24 px-4 md:px-8 bg-gray-50 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100 rounded-full blur-[100px] opacity-60 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-100 rounded-full blur-[100px] opacity-60 pointer-events-none"></div>

        <div className="max-w-6xl mx-auto relative z-10">
          <RevealOnScroll>
            <div className="text-center mb-16">
              <h3 className="text-5xl font-black text-gray-900 mb-4 tracking-tighter uppercase">Abonnements PaperPRO</h3>
              <div className="w-20 h-2 bg-gradient-to-r from-indigo-600 to-yellow-400 mx-auto rounded-full mb-6"></div>
              <p className="text-gray-500 text-xl max-w-2xl mx-auto font-light italic">
                Rejoignez l'élite. Choisissez votre niveau d'engagement.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-5xl mx-auto items-stretch">
            
            {/* PaperPRO PREMIUM */}
            <RevealOnScroll delay={100} className="h-full">
              <div className={`bg-white rounded-3xl p-8 shadow-xl border border-indigo-100 h-full flex flex-col transition-all duration-300 relative overflow-hidden group ${isPremiumOrHigher ? 'opacity-80 grayscale-[0.5]' : 'hover:-translate-y-2'}`}>
                <div className="absolute top-0 right-0 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-bl-2xl font-black text-xs uppercase tracking-widest">
                  Populaire
                </div>
                
                <h4 className="text-2xl font-black text-indigo-900 uppercase tracking-tight mb-2">PaperPRO Premium</h4>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-gray-900">6</span>
                  <span className="text-lg font-bold text-gray-500">feuilles / semaine</span>
                </div>
                
                <ul className="space-y-4 mb-8 flex-grow">
                  {[
                    "Réduction jusqu'à -50% sur toute la gamme",
                    "Accès aux articles exclusifs",
                    "Option PaperSpeed incluse",
                    "Meilleure qualité de papier garantie",
                    "Accès anticipé aux nouveautés (+ réductions)",
                    "Et encore plus d'avantages !"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="bg-indigo-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                         <svg className="w-3 h-3 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <span className="text-gray-600 text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  onClick={() => handleSubscribe('PREMIUM')} 
                  disabled={isPremiumOrHigher}
                  className={`w-full py-4 shadow-lg shadow-indigo-200 uppercase font-black tracking-widest ${isPremiumOrHigher ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' : ''}`}
                >
                  {isVip ? 'Inclus dans VIP+' : isPremiumOrHigher ? 'Déjà Actif' : 'Devenir Premium'}
                </Button>
              </div>
            </RevealOnScroll>

            {/* PaperPRO VIP+ */}
            <RevealOnScroll delay={200} className="h-full">
              <div className={`bg-gray-900 rounded-3xl p-8 shadow-2xl border-2 border-yellow-500 h-full flex flex-col transform transition-all duration-300 relative overflow-hidden ${isVip ? 'opacity-90' : 'md:scale-105 hover:-translate-y-2'}`}>
                {/* Shine effect */}
                {!isVip && (
                   <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/10 to-transparent pointer-events-none"></div>
                )}
                
                <div className="absolute top-0 right-0 bg-gradient-to-l from-yellow-500 to-yellow-400 text-black px-4 py-2 rounded-bl-2xl font-black text-xs uppercase tracking-widest flex items-center gap-1 shadow-lg">
                  <span>👑</span> L'Ultime Expérience
                </div>

                <h4 className="text-2xl font-black text-white uppercase tracking-tight mb-2">PaperPRO VIP+</h4>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-yellow-400">9</span>
                  <span className="text-lg font-bold text-gray-400">feuilles / semaine</span>
                </div>

                <ul className="space-y-4 mb-8 flex-grow">
                  {[
                    "Tous les avantages PREMIUM inclus",
                    "Réductions folles jusqu'à -80% !!",
                    "Articles 100% Exclusifs VIP",
                    "Option PaperPRO MAX incluse",
                    "Option PaperSpeed incluse",
                    "Livraison & Fabrication Prioritaires",
                    "Personnalisation du style du site",
                    "Et bien plus encore..."
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="bg-yellow-500/20 rounded-full p-1 mt-0.5 flex-shrink-0">
                         <svg className="w-3 h-3 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <span className="text-gray-200 text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                   onClick={() => handleSubscribe('VIP+')} 
                   disabled={isVip}
                   className={`w-full py-4 uppercase font-black tracking-widest border-0 ${
                     isVip 
                       ? 'bg-gray-800 text-yellow-500/50 cursor-not-allowed' 
                       : 'bg-gradient-to-r from-yellow-500 to-yellow-400 text-black hover:from-yellow-400 hover:to-yellow-300 shadow-lg shadow-yellow-500/20'
                   }`}
                >
                  {isVip ? 'Déjà Membre VIP+' : 'Devenir VIP+'}
                </Button>
              </div>
            </RevealOnScroll>

          </div>
        </div>
      </section>

      {/* Why PaperPRO */}
      <section className="py-24 px-4 md:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <RevealOnScroll delay={0}>
              <div className="space-y-4 group hover:-translate-y-2 transition-transform duration-300">
                <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform">🎻</div>
                <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Héritage Classique</h4>
                <p className="text-gray-500 font-light italic">Le respect des formes ancestrales du pliage pour un son authentique.</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <div className="space-y-4 group hover:-translate-y-2 transition-transform duration-300">
                <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform">⚡</div>
                <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Nouvelle Ère</h4>
                <p className="text-gray-500 font-light italic">Des matériaux innovants pour une durabilité et une esthétique futuriste.</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={300}>
              <div className="space-y-4 group hover:-translate-y-2 transition-transform duration-300">
                <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform">🍃</div>
                <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Économie de Papier</h4>
                <p className="text-gray-500 font-light italic">Pas d'argent, juste l'échange noble de la matière première.</p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <ProductDetailsModal 
        product={selectedProduct} 
        userTier={userTier}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={onAddToCart}
      />

      <SubscriptionModal 
        isOpen={!!subscriptionPlan}
        plan={subscriptionPlan}
        onClose={() => setSubscriptionPlan(null)}
        onSubmitRequest={onNewSubscriptionRequest}
      />
    </div>
  );
};

export default HomePage;