import React, { useState, useMemo, useEffect } from 'react';
import { Product, ProductOptions, MemberTier } from '../types';
import Button from './Button';

interface ProductDetailsModalProps {
  product: Product | null;
  userTier: MemberTier; // Ajouté pour gérer les permissions
  onClose: () => void;
  onAddToCart: (product: Product, options: ProductOptions, finalPrice: number) => void;
}

const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  userTier,
  onClose,
  onAddToCart,
}) => {
  const [isAdded, setIsAdded] = useState(false);
  const [color, setColor] = useState<ProductOptions['color']>('Blanc');
  const [isPaperSpeed, setIsPaperSpeed] = useState(false);
  const [isPaperProMax, setIsPaperProMax] = useState(false);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Reset states when product changes
  useEffect(() => {
    if (product) {
      setColor('Blanc');
      setIsPaperSpeed(false);
      setIsPaperProMax(false);
      setIsNewCustomer(false);
      setIsAdded(false);
    }
  }, [product]);

  const is15cm = product?.id === 'classic-15cm';

  const paperSpeedPrice = useMemo(() => {
    if (!product) return 0;
    const name = product.name.toLowerCase();
    if (name.includes('mètre')) return 5;
    const match = name.match(/(\d+)\s*cm/);
    if (match) {
      const size = parseInt(match[1]);
      return size < 35 ? 2 : 5;
    }
    return 5;
  }, [product]);

  const paperProMaxPrice = useMemo(() => {
    if (!product) return 0;
    const name = product.name.toLowerCase();
    
    // Si c'est en mètres, c'est forcément > 30cm
    if (name.includes('mètre')) return 5;
    
    // Si c'est en cm
    const match = name.match(/(\d+)\s*cm/);
    if (match) {
      const size = parseInt(match[1]);
      // Moins de 30cm = 3 feuilles, sinon 5 feuilles
      return size < 30 ? 3 : 5;
    }
    
    // Par défaut pour les produits sans taille explicite (Next-Gen, etc.)
    return 5;
  }, [product]);

  const OPTIONS_PRICES = useMemo(() => ({
    colors: {
      'Blanc': 0,
      'Bleu': 5,
      'Vert': 5,
      'Rose': 5,
    }
  }), []);

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    
    // Prix de base : Si 15cm et Nouveau Client coché = 0, sinon prix normal
    let total = (is15cm && isNewCustomer) ? 0 : product.price;
    
    total += OPTIONS_PRICES.colors[color];
    if (isPaperSpeed) total += paperSpeedPrice;
    if (isPaperProMax) total += paperProMaxPrice;
    return total;
  }, [product, color, isPaperSpeed, isPaperProMax, isNewCustomer, is15cm, OPTIONS_PRICES, paperSpeedPrice, paperProMaxPrice]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, { color, isPaperSpeed, isPaperProMax, isNewCustomer }, totalPrice);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const hasPromo = product.originalPrice && product.originalPrice > product.price;

  // LOGIQUE DE RESTRICTION
  const isVipLocked = product.isVip && userTier !== 'VIP+';
  const isPremiumLocked = product.isPremium && userTier === 'FREE';
  const isLocked = isVipLocked || isPremiumLocked;

  // Texte du blocage
  let lockTitle = "";
  let lockMessage = "";
  
  if (isVipLocked) {
    lockTitle = "Réservé VIP+";
    lockMessage = "Cet article est une exclusivité absolue pour nos membres VIP+. Rejoignez l'élite pour y accéder.";
  } else if (isPremiumLocked) {
    lockTitle = "Réservé Premium";
    lockMessage = "Cet article de qualité supérieure est réservé à nos membres Premium et VIP+. Abonnez-vous pour le commander.";
  }

  return (
    <div className="fixed inset-0 z-[110] bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row relative animate-scale-in max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-white/80 rounded-full p-2 shadow-md hover:bg-white transition-colors"
          aria-label="Fermer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="w-full md:w-1/2 h-48 md:h-auto overflow-hidden bg-gray-50 flex items-center justify-center border-r border-gray-100">
          {imgError ? (
            <div className="flex flex-col items-center justify-center p-12 text-center h-full w-full">
              <div className="text-8xl mb-6">📄</div>
              <h3 className="text-2xl font-black text-indigo-700 uppercase tracking-widest">{product.name}</h3>
              <p className="text-gray-400 mt-2 font-bold uppercase text-[10px] tracking-tighter">Artisanat PaperPRO Garanti</p>
            </div>
          ) : (
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col overflow-y-auto">
          <div className="mb-4">
            {product.isVip && (
               <span className="bg-black text-yellow-400 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest mb-2 inline-block mr-2">👑 Réservé VIP+</span>
            )}
            {product.isPremium && (
               <span className="bg-indigo-600 text-white px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest mb-2 inline-block">💎 Réservé Premium</span>
            )}
            <h2 className="text-3xl font-black text-gray-900 mb-1 tracking-tight">{product.name}</h2>
            {product.deliveryTime && (
              <p className="text-indigo-600 font-bold text-sm mb-2 uppercase tracking-tighter italic">Estimation : {product.deliveryTime}</p>
            )}
            <div className="w-12 h-1 bg-indigo-500 rounded-full"></div>
          </div>
          
          <p className="text-gray-600 mb-6 font-light leading-relaxed italic">
            {product.description}
          </p>

          {isLocked ? (
             <div className="flex flex-col h-full justify-center items-center space-y-6 p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 mt-4">
                <div className="bg-white p-4 rounded-full shadow-md">
                  <span className="text-4xl">🚫</span>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-black text-gray-900 uppercase mb-3">{lockTitle}</h3>
                  <p className="text-gray-600 leading-relaxed font-medium">
                    {lockMessage}
                  </p>
                </div>
                <Button onClick={onClose} variant="outline" className="w-full mt-4 border-2 font-black uppercase tracking-widest">
                  Retour à la boutique
                </Button>
             </div>
          ) : (
            <>
              <div className="space-y-6 mb-8">
                
                {/* Case spécial Nouveau Client pour 15cm */}
                {is15cm && (
                  <div className="bg-yellow-50 border-2 border-yellow-200 p-4 rounded-xl animate-pulse">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <div className="relative flex items-center">
                        <input 
                          type="checkbox" 
                          className="peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 border-yellow-400 transition-all checked:border-yellow-600 checked:bg-yellow-500"
                          checked={isNewCustomer}
                          onChange={(e) => setIsNewCustomer(e.target.checked)}
                        />
                        <svg className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </div>
                      <div>
                        <span className="font-black text-yellow-800 uppercase text-sm tracking-wide">Je suis un nouveau client</span>
                        <p className="text-xs text-yellow-700 italic">Cochez cette case pour obtenir cet accordéon <span className="underline font-bold">GRATUITEMENT</span>.</p>
                      </div>
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest mb-3">Finition Couleur</label>
                  <div className="flex flex-wrap gap-3">
                    {(['Blanc', 'Bleu', 'Vert', 'Rose'] as const).map((c) => (
                      <button
                        key={c}
                        onClick={() => setColor(c)}
                        className={`px-4 py-2 rounded-xl border-2 transition-all ${
                          color === c 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold' 
                          : 'border-gray-100 hover:border-gray-200 text-gray-500'
                        }`}
                      >
                        {c} {OPTIONS_PRICES.colors[c] > 0 && <span className="text-xs ml-1 opacity-60">(+{OPTIONS_PRICES.colors[c]} f.)</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest mb-1">Services Premium</label>
                  
                  {/* PaperSPEED Option */}
                  <div 
                    onClick={() => setIsPaperSpeed(!isPaperSpeed)}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      isPaperSpeed ? 'border-indigo-600 bg-indigo-50 shadow-sm' : 'border-gray-50 hover:border-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded flex items-center justify-center border-2 ${isPaperSpeed ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'}`}>
                        {isPaperSpeed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 uppercase text-xs">PaperSPEED</h4>
                        <p className="text-[10px] text-gray-500 italic">Fabrication Prioritaire</p>
                      </div>
                    </div>
                    <span className="font-black text-indigo-600">+{paperSpeedPrice} feuilles</span>
                  </div>

                  {/* PaperPRO MAX Option */}
                  <div 
                    onClick={() => setIsPaperProMax(!isPaperProMax)}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      isPaperProMax ? 'border-indigo-600 bg-indigo-50 shadow-sm' : 'border-gray-50 hover:border-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded flex items-center justify-center border-2 ${isPaperProMax ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'}`}>
                        {isPaperProMax && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 uppercase text-xs">PaperPRO MAX</h4>
                        <p className="text-[10px] text-gray-500 italic">Robustesse et Finitions Élite</p>
                      </div>
                    </div>
                    <span className="font-black text-indigo-600">+{paperProMaxPrice} feuilles</span>
                  </div>

                </div>
              </div>

              <div className="bg-gray-900 p-6 rounded-2xl mb-6 flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-xs text-indigo-400 font-black uppercase tracking-widest block mb-1">Total feuilles</span>
                  <div className="flex flex-col">
                    {hasPromo && !isNewCustomer && (
                       <span className="text-sm font-bold text-gray-500 line-through opacity-70">
                         Prix normal: {(product.originalPrice || 0) + OPTIONS_PRICES.colors[color] + (isPaperSpeed?paperSpeedPrice:0) + (isPaperProMax?paperProMaxPrice:0)} f.
                       </span>
                    )}
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-white">{totalPrice.toFixed(0)}</span>
                      {is15cm && isNewCustomer && (
                        <span className="text-sm font-bold text-yellow-400 uppercase line-through opacity-50">
                          {product.price + OPTIONS_PRICES.colors[color] + (isPaperSpeed?paperSpeedPrice:0) + (isPaperProMax?paperProMaxPrice:0)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {is15cm && isNewCustomer ? (
                     <span className="bg-yellow-400 text-yellow-900 px-2 py-1 rounded font-black text-xs uppercase tracking-tighter animate-pulse">Offert !</span>
                  ) : hasPromo ? (
                     <span className="bg-red-600 text-white px-2 py-1 rounded font-black text-xs uppercase tracking-tighter">Promo !</span>
                  ) : (
                    <span className="text-[10px] text-gray-400 block italic uppercase tracking-tighter">Artisanat PaperPRO</span>
                  )}
                </div>
              </div>

              <div className="mt-auto flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleAdd} 
                  size="lg" 
                  className={`flex-grow py-4 shadow-xl transition-all duration-300 uppercase tracking-widest font-black ${
                    isAdded ? 'bg-green-500 hover:bg-green-600 scale-[1.02]' : 'hover:scale-[1.02]'
                  }`}
                >
                  {isAdded ? 'Ajouté !' : 'Confirmer'}
                </Button>
                <Button variant="outline" size="lg" onClick={onClose} className="sm:w-1/3 py-4 uppercase tracking-tighter text-sm">
                  Retour
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsModal;