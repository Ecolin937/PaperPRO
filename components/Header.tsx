import React from 'react';
import { Page, CartItem, User, MemberTier } from '../types';

interface HeaderProps {
  onNavigate: (page: Page) => void;
  cartItems: CartItem[];
  onToggleCart: () => void;
  user: User | null;
  userTier: MemberTier;
  onOpenAuth: () => void;
  onLogout: () => void;
  onCancelSubscription?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNavigate, cartItems, onToggleCart, user, userTier, onOpenAuth, onLogout, onCancelSubscription }) => {
  const totalItemsInCart = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const getTierBadge = () => {
    if (userTier === 'VIP+') {
      return (
        <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm border border-yellow-500">
            <span>👑</span> VIP+
            </span>
            {onCancelSubscription && (
                <button 
                  onClick={onCancelSubscription} 
                  className="text-[9px] text-red-500 hover:text-red-700 underline font-bold"
                  title="Annuler l'abonnement"
                >
                  Annuler
                </button>
            )}
        </div>
      );
    }
    if (userTier === 'PREMIUM') {
      return (
        <div className="flex items-center gap-2">
            <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm border border-indigo-400">
            <span>💎</span> PRO
            </span>
            {onCancelSubscription && (
                <button 
                  onClick={onCancelSubscription} 
                  className="text-[9px] text-red-500 hover:text-red-700 underline font-bold"
                  title="Annuler l'abonnement"
                >
                  Annuler
                </button>
            )}
        </div>
      );
    }
    return null;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md shadow-sm p-4 md:px-8 flex items-center justify-between border-b border-gray-100">
      <div className="flex items-center space-x-8">
        <h1
          className="text-2xl md:text-3xl font-black text-indigo-700 cursor-pointer tracking-tighter"
          onClick={() => onNavigate(Page.Home)}
        >
          Paper<span className="text-gray-800">PRO</span>
        </h1>
        
        <nav className="hidden lg:flex items-center space-x-6 text-sm font-bold uppercase tracking-widest">
          <a onClick={() => onNavigate(Page.Home)} className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Accueil</a>
          
          <button 
            onClick={() => onNavigate(Page.Arcade)} 
            className="group relative px-5 py-2 rounded-full cursor-pointer transition-all hover:scale-105"
          >
             <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-70 group-hover:opacity-100 transition duration-200 animate-pulse"></div>
             <div className="relative flex items-center gap-2 bg-black px-4 py-1 rounded-full ring-1 ring-white/10">
               <span className="text-lg animate-bounce">👾</span> 
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 font-black">Arcade</span>
             </div>
          </button>

          <a onClick={() => onNavigate(Page.Shop)} className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Boutique</a>
          <a onClick={() => onNavigate(Page.Custom)} className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Personnaliser</a>
          {user && ( // Lien vers le tableau de bord uniquement si l'utilisateur est connecté
            <a onClick={() => onNavigate(Page.UserDashboard)} className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Mon Compte</a>
          )}
        </nav>
      </div>

      <div className="flex items-center space-x-4">
        {/* Badge visible même si non connecté pour simuler la persistance browser */}
        {getTierBadge()}

        {user ? (
          <div className="flex items-center space-x-3 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
            <span className="text-sm font-bold text-indigo-700 hidden sm:inline">{user.name}</span>
            <button 
              onClick={onLogout}
              className="text-gray-400 hover:text-red-500 transition-colors"
              title="Déconnexion"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="text-sm font-bold text-gray-700 hover:text-indigo-600 px-4 py-2 rounded-full border border-gray-200 transition-all flex items-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="hidden sm:inline">Connexion</span>
          </button>
        )}

        <button
          className="relative p-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
          onClick={onToggleCart}
          aria-label="Toggle Cart"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          {totalItemsInCart > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
              {totalItemsInCart}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;