import React from 'react';
import Button from './Button';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentHue: number;
  currentRadius: string;
  onUpdateTheme: (hue: number, sat: string, radius: string) => void;
}

const THEMES = [
  { name: 'PaperPRO Original', hue: 244, sat: '65%', color: '#4f46e5' },
  { name: 'Passion Rouge', hue: 350, sat: '75%', color: '#ef4444' },
  { name: 'Nature Zen', hue: 142, sat: '70%', color: '#22c55e' },
  { name: 'Luxe Doré', hue: 45, sat: '80%', color: '#f59e0b' },
  { name: 'Océan Profond', hue: 195, sat: '75%', color: '#0ea5e9' },
  { name: 'Royal Violet', hue: 270, sat: '70%', color: '#a855f7' },
  { name: 'Chocolat Chaud', hue: 25, sat: '60%', color: '#9a3412' },
  { name: 'Nuit Noire', hue: 220, sat: '10%', color: '#374151' },
];

const RADIUS_OPTIONS = [
  { name: 'Carré', value: '0px' },
  { name: 'Standard', value: '0.5rem' },
  { name: 'Arrondi', value: '1.5rem' },
];

const ThemeModal: React.FC<ThemeModalProps> = ({ isOpen, onClose, currentHue, currentRadius, onUpdateTheme }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative border border-gray-100 animate-scale-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors bg-gray-100 rounded-full p-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-8">
          <div className="text-center mb-8">
            <span className="text-4xl mb-2 block">🎨</span>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Studio de Design</h2>
            <p className="text-gray-500 text-sm">Personnalisez l'apparence de PaperPRO à votre goût.</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Couleur Principale</label>
              <div className="grid grid-cols-4 gap-3">
                {THEMES.map((theme) => (
                  <button
                    key={theme.name}
                    onClick={() => onUpdateTheme(theme.hue, theme.sat, currentRadius)}
                    className={`group relative w-full aspect-square rounded-xl flex flex-col items-center justify-center transition-all ${currentHue === theme.hue ? 'ring-2 ring-offset-2 ring-gray-900 scale-105' : 'hover:scale-105'}`}
                    style={{ backgroundColor: theme.color }}
                  >
                    {currentHue === theme.hue && (
                      <span className="absolute inset-0 flex items-center justify-center text-white/90">
                        <svg className="w-6 h-6 drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      </span>
                    )}
                    <span className="absolute -bottom-6 text-[10px] font-bold text-gray-500 w-full text-center opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4">
               <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Style des Formes</label>
               <div className="flex bg-gray-100 p-1 rounded-xl">
                 {RADIUS_OPTIONS.map((option) => (
                   <button
                    key={option.name}
                    onClick={() => onUpdateTheme(currentHue, '65%', option.value)} // On garde la saturation par défaut si on change juste le radius pour simplifier
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${currentRadius === option.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     {option.name}
                   </button>
                 ))}
               </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <Button onClick={onClose} className="w-full py-3 shadow-lg uppercase font-black tracking-widest">
              Valider mon style
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeModal;