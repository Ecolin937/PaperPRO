import React, { useState } from 'react';
import { Product } from '../types';
import Button from './Button';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails }) => {
  const [imgError, setImgError] = useState(false);

  // Logic pour l'affichage spécial du 15cm
  const is15cm = product.id === 'classic-15cm';
  const hasPromo = product.originalPrice && product.originalPrice > product.price;

  // Déterminer la classe de bordure et ring en fonction du statut
  const borderClass = product.isVip 
    ? 'border-yellow-400 ring-2 ring-yellow-200' 
    : product.isPremium 
      ? 'border-indigo-500 ring-2 ring-indigo-200'
      : 'border-transparent hover:border-indigo-100';

  return (
    <div className={`group bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col border h-full relative ${borderClass}`}>
      
      {/* Bandeau Gratuit pour 15cm */}
      {is15cm && (
        <div className="absolute top-0 right-0 z-20 bg-gradient-to-l from-yellow-400 to-yellow-300 text-indigo-900 font-black text-[10px] px-3 py-1 rounded-bl-xl shadow-md uppercase tracking-wide">
          Gratuit nouveaux clients !
        </div>
      )}

      {/* Bandeau Promo Classique */}
      {hasPromo && !is15cm && !product.isVip && !product.isPremium && (
        <div className="absolute top-0 right-0 z-20 bg-red-500 text-white font-black text-[10px] px-3 py-1 rounded-bl-xl shadow-md uppercase tracking-wide">
          PROMO
        </div>
      )}

      {/* Bandeau VIP */}
      {product.isVip && (
        <div className="absolute top-0 right-0 z-20 bg-black text-yellow-400 font-black text-[10px] px-3 py-1 rounded-bl-xl shadow-md uppercase tracking-wide flex items-center gap-1">
          <span>👑</span> VIP ONLY
        </div>
      )}

      {/* Bandeau Premium */}
      {product.isPremium && (
        <div className="absolute top-0 right-0 z-20 bg-indigo-600 text-white font-black text-[10px] px-3 py-1 rounded-bl-xl shadow-md uppercase tracking-wide flex items-center gap-1">
          <span>💎</span> PRO ONLY
        </div>
      )}

      <div 
        className="relative overflow-hidden cursor-pointer h-48 bg-gray-50 flex items-center justify-center"
        onClick={() => onViewDetails(product)}
      >
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-indigo-50 p-8 text-center animate-fade-in">
            <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">📄</div>
            <div className="space-y-1">
              <p className="text-indigo-600 font-black uppercase text-xs tracking-widest">{product.name}</p>
              <p className="text-gray-400 text-[9px] uppercase font-bold tracking-tighter">PaperPRO Artisanat</p>
            </div>
          </div>
        ) : (
          <img
            src={product.imageUrl}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
            loading="lazy"
          />
        )}
        <div className="absolute inset-0 bg-indigo-900/0 group-hover:bg-indigo-900/10 transition-all duration-500 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 bg-white text-indigo-700 px-8 py-3 rounded-full font-black shadow-2xl transform translate-y-8 group-hover:translate-y-0 transition-all duration-500 scale-90 group-hover:scale-100 uppercase text-[10px] tracking-[0.2em]">
            Détails
          </span>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 
            className="text-lg font-black text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors leading-tight tracking-tight"
            onClick={() => onViewDetails(product)}
          >
            {product.name}
          </h3>
        </div>
        
        {/* Affichage de la catégorie ou sous-catégorie */}
        <div className="mb-3">
           <span className={`text-[9px] px-2 py-1 rounded font-black uppercase tracking-widest ${
              product.isVip 
                ? 'bg-yellow-100 text-yellow-800' 
                : product.isPremium 
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'bg-gray-100 text-gray-500'
           }`}>
             {product.subCategory ? product.subCategory.split(' ')[2] + ' ' + (product.subCategory.split(' ')[3] || '') : product.category}
           </span>
        </div>

        <p className="text-gray-500 text-xs mb-6 line-clamp-2 font-light leading-relaxed">
          {product.description}
        </p>
        
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-50">
          <div className="flex flex-col">
            {hasPromo && (
              <span className="text-xs text-gray-400 line-through font-bold">
                {product.originalPrice?.toFixed(0)} f.
              </span>
            )}
            <div>
              <span className={`text-xl font-black ${hasPromo ? 'text-red-600' : 'text-indigo-600'}`}>
                {product.price.toFixed(0)}
              </span>
              <span className="text-[10px] font-bold text-gray-400 ml-1 uppercase tracking-tighter">feuilles</span>
            </div>
          </div>
          <Button 
            onClick={() => onViewDetails(product)} 
            size="sm"
            className={`hover:shadow-lg hover:-translate-y-0.5 transform transition-all font-black px-4 py-1 uppercase tracking-tighter rounded-xl text-xs ${
                product.isVip 
                ? 'bg-black text-yellow-400 hover:bg-gray-800' 
                : product.isPremium 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : ''
            }`}
          >
            {product.isVip || product.isPremium ? 'Voir' : 'Acheter'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;