import React, { useState, useEffect } from 'react';
import Button from './Button';

const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Vérifie si l'utilisateur a déjà fait un choix
    const hasConsent = localStorage.getItem('paperpro_cookie_consent');

    if (!hasConsent) {
      // Délai de 4 secondes avant affichage
      const timer = setTimeout(() => {
        setShouldRender(true);
        // Petit délai pour permettre l'animation CSS
        setTimeout(() => setIsVisible(true), 100);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'declined') => {
    localStorage.setItem('paperpro_cookie_consent', choice);
    setIsVisible(false);
    setTimeout(() => setShouldRender(false), 500); // Attendre la fin de l'animation de sortie
  };

  if (!shouldRender) return null;

  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 z-[200] p-4 md:p-6 transition-transform duration-500 ease-in-out ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="max-w-7xl mx-auto bg-white/95 backdrop-blur-md border border-gray-200 shadow-2xl rounded-2xl p-6 md:flex items-center justify-between gap-6">
        <div className="flex items-start gap-4 mb-4 md:mb-0">
          <div className="text-4xl bg-indigo-50 p-2 rounded-xl hidden sm:block">🍪</div>
          <div>
            <h4 className="text-lg font-black text-indigo-900 uppercase tracking-tight mb-1">
              Des cookies croustillants ?
            </h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              Chez PaperPRO, nous utilisons des cookies (pas en papier, promis) pour améliorer votre expérience de navigation et analyser notre trafic.
            </p>
          </div>
        </div>
        
        <div className="flex gap-3 flex-shrink-0">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleChoice('declined')}
            className="border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-50"
          >
            Refuser
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => handleChoice('accepted')}
            className="shadow-lg shadow-indigo-200 bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
          >
            Accepter les cookies
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;