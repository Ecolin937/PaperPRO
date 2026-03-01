import React from 'react';
import Button from './Button';

interface VipUpsellModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

const VipUpsellModal: React.FC<VipUpsellModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black bg-opacity-90 backdrop-blur-md flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative border border-yellow-500/30 animate-scale-in flex flex-col items-center text-center p-8">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(234,179,8,0.3)] animate-pulse">
          <span className="text-4xl">🎨</span>
        </div>

        <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">
          Style Réservé <span className="text-yellow-400">VIP+</span>
        </h2>
        
        <div className="w-16 h-1 bg-yellow-500 rounded-full mb-6"></div>

        <p className="text-gray-300 mb-8 font-light leading-relaxed">
          La personnalisation avancée du design de PaperPRO est une fonctionnalité exclusive réservée aux membres de l'élite.
          <br/><br/>
          <strong>Changez les couleurs, les formes et l'ambiance du site</strong> pour une expérience qui vous ressemble.
        </p>

        <div className="space-y-4 w-full">
          <Button 
            onClick={onUpgrade}
            className="w-full py-4 bg-gradient-to-r from-yellow-500 to-yellow-400 text-black font-black uppercase tracking-widest hover:from-yellow-400 hover:to-yellow-300 shadow-xl border-0"
          >
            Devenir VIP+ Maintenant
          </Button>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 text-sm uppercase font-bold tracking-widest transition-colors"
          >
            Non merci, je garde le style par défaut
          </button>
        </div>

      </div>
    </div>
  );
};

export default VipUpsellModal;