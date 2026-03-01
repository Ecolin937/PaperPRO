import React, { useState, useEffect } from 'react';
import Button from '../components/Button';
import RevealOnScroll from '../components/RevealOnScroll';
import SnakeGame from '../components/SnakeGame';
import PaperPRORiddleGame from '../components/GuessTheTuneGame'; 
import PaperCraftGame from '../components/PaperCraftGame'; 
import PaperTowerGame from '../components/PaperTowerGame';
import { MemberTier, User, Page } from '../types';
import { authService } from '../services/authService';

interface ArcadePageProps {
  user: User | null;
  userTier: MemberTier;
  onNavigate: (page: Page) => void;
}

const ArcadePage: React.FC<ArcadePageProps> = ({ user, userTier, onNavigate }) => {
  const [minecraftTrialUsed, setMinecraftTrialUsed] = useState(false);

  useEffect(() => {
    // Vérifier si l'essai gratuit a déjà été consommé
    // Si connecté, on regarde dans le profil utilisateur (Base de données)
    if (user && user.minecraftTrialUsed) {
      setMinecraftTrialUsed(true);
    } 
    // Sinon, fallback sur localStorage pour les non-connectés
    else {
      const hasUsedTrial = localStorage.getItem('paperpro_minecraft_trial_used');
      if (hasUsedTrial === 'true') {
        setMinecraftTrialUsed(true);
      }
    }
  }, [user]);

  const handleMinecraftClick = async (url: string) => {
    if (userTier === 'VIP+') {
      // Accès illimité pour VIP+
      window.open(url, '_blank');
    } else {
      // Logique pour les non-VIP+
      if (!minecraftTrialUsed) {
        alert("Ceci est votre ESSAI GRATUIT UNIQUE. Profitez-en bien ! Une fois la fenêtre fermée, il faudra être VIP+ pour revenir.");
        
        // Marquer comme utilisé
        setMinecraftTrialUsed(true);
        localStorage.setItem('paperpro_minecraft_trial_used', 'true');
        
        // Si utilisateur connecté, on sauvegarde dans la VRAIE base de données
        if (user && user.id) {
           await authService.setMinecraftTrialUsed(user.id);
        }

        window.open(url, '_blank');
      }
    }
  };

  const goToSubscriptions = () => {
    onNavigate(Page.Home);
    setTimeout(() => {
      const element = document.getElementById('abonnements');
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const GameCard = ({ 
    title, 
    description, 
    icon, 
    tier, 
    children, 
    externalLink,
    isMinecraft
  }: { 
    title: string; 
    description: string; 
    icon: string; 
    tier: MemberTier; 
    children?: React.ReactNode; 
    externalLink?: string;
    isMinecraft?: boolean;
  }) => {
    
    let isUnlocked = false;
    let isTrialAvailable = false;

    // Logique de déverrouillage
    if (userTier === 'VIP+') {
      isUnlocked = true;
    } else if (userTier === 'PREMIUM') {
      if (tier === 'PREMIUM' || tier === 'FREE') isUnlocked = true;
    } else { // FREE
      if (tier === 'FREE') isUnlocked = true;
    }

    // Cas spécial Minecraft : Essai gratuit si pas encore utilisé
    if (isMinecraft && !isUnlocked && !minecraftTrialUsed) {
        isTrialAvailable = true;
    }

    const tierStyleMap: Record<MemberTier, { color: string; bgColor: string; textColor: string }> = {
      'VIP+': { color: 'yellow-500', bgColor: 'yellow-50', textColor: 'yellow-800' },
      'PREMIUM': { color: 'indigo-600', bgColor: 'indigo-50', textColor: 'indigo-800' },
      'FREE': { color: 'gray-400', bgColor: 'gray-50', textColor: 'gray-600' },
    };
    const { color: tierColor, bgColor: tierBgColor, textColor: tierTextColor } = tierStyleMap[tier];

    const renderLockOverlay = () => (
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 rounded-3xl z-20 animate-fade-in text-center">
        <span className="text-5xl mb-4">🔒</span>
        <p className="font-bold text-gray-700 mb-2">
          {isMinecraft && minecraftTrialUsed ? "Essai Gratuit Terminé" : `Réservé aux membres ${tier}`}
        </p>
        <p className="text-xs text-gray-500 mb-4 max-w-[200px]">
          {isMinecraft && minecraftTrialUsed 
            ? "Vous avez déjà utilisé votre session découverte." 
            : "Rejoignez le club pour débloquer ce contenu."}
        </p>
        <Button onClick={goToSubscriptions} size="sm" className={`bg-${tierColor} text-white font-bold uppercase tracking-wide shadow-lg`}>
          Devenir {tier}
        </Button>
      </div>
    );

    return (
      <div className={`relative bg-white rounded-3xl shadow-xl p-6 border border-gray-100 flex flex-col items-center text-center h-full transition-all duration-300 ${isUnlocked || isTrialAvailable ? 'hover:-translate-y-1' : ''}`}>
        
        {/* Affichage du cadenas si verrouillé ET pas d'essai disponible */}
        {!isUnlocked && !isTrialAvailable && renderLockOverlay()}
        
        <div className={`bg-${tierBgColor} text-${tierTextColor} w-16 h-16 rounded-full flex items-center justify-center mb-4 text-3xl shadow-sm relative`}>
          {icon}
          {isTrialAvailable && (
             <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[9px] font-black px-2 py-1 rounded-full uppercase animate-bounce">
               Essai !
             </span>
          )}
        </div>
        
        <h4 className="text-xl font-black text-gray-900 mb-2 uppercase tracking-tight">{title}</h4>
        <p className="text-gray-500 text-sm mb-6">{description}</p>
        
        <div className="flex-grow flex items-center justify-center w-full">
          {externalLink ? (
            <Button 
              onClick={() => handleMinecraftClick(externalLink)}
              className={`py-3 px-6 shadow-md font-black uppercase tracking-wide ${isTrialAvailable ? 'bg-green-600 hover:bg-green-700 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'}`}
              disabled={!isUnlocked && !isTrialAvailable}
            >
              {isTrialAvailable ? 'Lancer Essai Gratuit' : 'Jouer (Externe)'}
            </Button>
          ) : (
            children
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 min-h-[calc(100vh-16rem)] space-y-16">
      <RevealOnScroll>
        <div className="text-center pt-8 mb-12">
          <div className="inline-block bg-gray-900 text-white px-4 py-1 rounded-t-lg font-mono text-xs mb-0 uppercase tracking-widest border-b-2 border-green-500">
             Mode Créatif Activé
          </div>
          <h2 className="text-5xl md:text-6xl font-black text-indigo-950 mb-4 tracking-tighter">
            PaperPRO <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-700 font-mono">BLOCS</span>
          </h2>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto font-light leading-relaxed">
            Un univers pixelisé où le papier rencontre le cube. Craftez, explorez, jouez !
          </p>
          <div className="w-24 h-1.5 bg-green-500 mx-auto mt-6 rounded-full"></div>
        </div>
      </RevealOnScroll>

      {/* Jeux Gratuits */}
      <section>
        <RevealOnScroll delay={100}>
          <div className="text-center mb-10">
            <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tight mb-2">Jeux Gratuits</h3>
            <p className="text-gray-500 italic">Accessibles à tous les membres PaperPRO.</p>
          </div>
        </RevealOnScroll>
        <RevealOnScroll delay={200}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <GameCard 
              title="Paper Tower Block" 
              description="Empilez les blocs le plus haut possible ! Attention à la découpe." 
              icon="🏗️" 
              tier="FREE"
            >
              <PaperTowerGame />
            </GameCard>
          </div>
        </RevealOnScroll>
      </section>

      {/* Jeux Premium */}
      <section>
        <RevealOnScroll delay={300}>
          <div className="text-center mb-10">
            <h3 className="text-3xl font-black text-indigo-900 uppercase tracking-tight mb-2">Jeux Premium (Block Edition)</h3>
            <p className="text-indigo-600 italic">Des expériences cubiques exclusives.</p>
          </div>
        </RevealOnScroll>
        <RevealOnScroll delay={400}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <GameCard 
              title="Snake Block Edition" 
              description="Le serpent classique dans un monde de blocs !" 
              icon="🐍" 
              tier="PREMIUM"
            >
              <SnakeGame />
            </GameCard>
            <GameCard 
              title="PaperCraft Miner 2D" 
              description="NOUVEAU ! Déplacez-vous, minez et craftez dans un monde ouvert." 
              icon="⛏️" 
              tier="PREMIUM"
            >
              <PaperCraftGame />
            </GameCard>
          </div>
        </RevealOnScroll>
      </section>

      {/* Jeux VIP+ */}
      <section>
        <RevealOnScroll delay={500}>
          <div className="text-center mb-10">
            <h3 className="text-3xl font-black text-yellow-500 uppercase tracking-tight mb-2">Jeux PaperPRO VIP+</h3>
            <p className="text-yellow-600 italic">L'accès exclusif à l'élite du divertissement.</p>
          </div>
        </RevealOnScroll>
        <RevealOnScroll delay={600}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <GameCard 
              title="Minecraft Classic" 
              description="L'original complet. Essai unique pour les non-VIP, illimité pour les VIP+." 
              icon="🟩" 
              tier="VIP+" 
              externalLink="https://classic.minecraft.net/"
              isMinecraft={true}
            />
             <GameCard 
              title="Défi PaperPRO" 
              description="Un quizz sur l'univers PaperPRO !" 
              icon="❓" 
              tier="VIP+"
            >
               <PaperPRORiddleGame />
            </GameCard>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
};

export default ArcadePage;