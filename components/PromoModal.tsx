import React from 'react';
import Button from './Button';

interface PromoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToShop: () => void;
}

const PromoModal: React.FC<PromoModalProps> = ({ isOpen, onClose, onNavigateToShop }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black bg-opacity-80 backdrop-blur-md flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-gray-900 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden relative flex flex-col md:flex-row border border-indigo-500/30 animate-scale-in">
        
        {/* Bouton Fermer */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-black/50 hover:bg-black/80 text-white rounded-full p-2 transition-all backdrop-blur-sm"
          aria-label="Fermer la publicité"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Image Section */}
        <div className="w-full md:w-1/2 h-64 md:h-auto relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 to-transparent z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=800" 
            alt="Accordéon Futuriste" 
            className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-1000"
          />
          <div className="absolute bottom-6 left-6 z-20">
            <span className="bg-indigo-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-indigo-500/50">
              Nouveauté
            </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-gray-900 text-white relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32 pointer-events-none"></div>
          
          <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter leading-none relative z-10">
            LE FUTUR <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">EST PLIÉ.</span>
          </h2>
          
          <p className="text-gray-400 mb-8 font-light text-lg leading-relaxed relative z-10">
            Découvrez la collection <strong>Next-Gen</strong>. Des matériaux acoustiques révolutionnaires pour une résonance qui défie les lois de la physique.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 relative z-10">
            <Button 
              onClick={onNavigateToShop} 
              className="bg-white text-indigo-900 hover:bg-gray-100 font-black px-8 py-4 shadow-xl shadow-indigo-900/50 text-lg uppercase tracking-wide"
            >
              Découvrir
            </Button>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-white font-bold py-4 transition-colors text-sm uppercase tracking-widest"
            >
              Non, je préfère le classique
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoModal;