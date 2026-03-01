import React, { useState } from 'react';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { recommendProducts } from '../services/geminiService';
import { Product, ProductOptions } from '../types';
import { INITIAL_PRODUCTS } from '../constants'; // Pour récupérer les détails des produits recommandés

interface AIProductAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, options: ProductOptions, finalPrice: number) => void;
  onViewProductDetails: (product: Product) => void;
}

interface RecommendedProductDisplay {
  id: string;
  name: string;
  reason: string;
  productDetails?: Product; // Full product details to add to cart or view
}

const AIProductAssistantModal: React.FC<AIProductAssistantModalProps> = ({ isOpen, onClose, onAddToCart, onViewProductDetails }) => {
  const [userPrompt, setUserPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendedProductDisplay[]>([]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!userPrompt.trim()) {
      setError("Veuillez décrire vos besoins pour que l'IA puisse vous aider.");
      return;
    }

    setLoading(true);
    setError(null);
    setRecommendations([]);

    try {
      const aiRecommendations = await recommendProducts(userPrompt);
      
      // Enrichir les recommandations avec les détails complets des produits
      const enrichedRecommendations: RecommendedProductDisplay[] = aiRecommendations.map(rec => {
        const productDetails = INITIAL_PRODUCTS.find(p => p.id === rec.id);
        return { ...rec, productDetails };
      });

      setRecommendations(enrichedRecommendations.filter(rec => rec.productDetails)); // Filtrer ceux qui n'ont pas trouvé de détails
      if (enrichedRecommendations.length === 0) {
        setError("L'IA n'a pas pu trouver de recommandations pertinentes pour le moment.");
      }

    } catch (err: any) {
      console.error("AI Assistant error:", err);
      setError(err.message || "Une erreur est survenue lors de la recherche de recommandations.");
    } finally {
      setLoading(false);
    }
  };

  // Default options for adding to cart
  const defaultProductOptions: ProductOptions = {
    color: 'Blanc',
    isPaperSpeed: false,
    isPaperProMax: false,
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black bg-opacity-70 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden relative border border-indigo-100 animate-scale-in">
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
            <span className="text-4xl mb-2 block">💡</span>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Assistant Produit IA</h2>
            <p className="text-gray-500 text-sm">Décrivez-nous ce que vous cherchez, notre IA vous aide à choisir !</p>
          </div>

          <div className="mb-6">
            <label htmlFor="ai-prompt" className="block text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-3">
              Vos Besoins
            </label>
            <textarea
              id="ai-prompt"
              className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl text-gray-800 resize-none min-h-[100px] transition-all text-base font-light outline-none"
              placeholder="Ex: Je cherche un accordéon pour ma fille de 8 ans qui débute, facile à manipuler et pas trop cher..."
              value={userPrompt}
              onChange={(e) => {
                setUserPrompt(e.target.value);
                setError(null);
              }}
              disabled={loading}
            ></textarea>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={loading || !userPrompt.trim()}
            className="w-full py-4 text-lg font-black shadow-lg shadow-indigo-100 transform hover:scale-[1.01] active:scale-[0.99]"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-3">
                <LoadingSpinner />
                <span>Recherche en cours...</span>
              </div>
            ) : 'Trouver des recommandations'}
          </Button>

          {error && (
            <div className="bg-red-50 border-2 border-red-100 text-red-600 px-6 py-4 rounded-2xl mt-8 font-bold flex items-center space-x-3 animate-bounce-in">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {recommendations.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-100 animate-fade-in">
              <h3 className="text-xl font-black text-gray-900 mb-6 uppercase tracking-tight text-center">Nos Suggestions pour Vous</h3>
              <div className="space-y-6">
                {recommendations.map((rec, index) => (
                  rec.productDetails && (
                    <div key={rec.id} className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 flex items-start space-x-4">
                      <img 
                        src={rec.productDetails.imageUrl} 
                        alt={rec.productDetails.name} 
                        className="w-20 h-20 object-cover rounded-xl shadow-sm border border-indigo-100 flex-shrink-0"
                      />
                      <div className="flex-grow">
                        <h4 className="font-black text-indigo-800 text-lg mb-1">{rec.name}</h4>
                        <p className="text-gray-700 text-sm mb-3 italic">"{rec.reason}"</p>
                        <div className="flex flex-wrap gap-2 mt-auto">
                           <Button 
                              size="sm" 
                              onClick={() => onViewProductDetails(rec.productDetails!)}
                              className="bg-indigo-600 text-white hover:bg-indigo-700 text-xs px-3 py-1 font-bold uppercase tracking-wide"
                            >
                              Voir les détails
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => onAddToCart(rec.productDetails!, defaultProductOptions, rec.productDetails!.price)}
                              className="text-xs px-3 py-1 font-bold uppercase tracking-wide"
                            >
                              Ajouter au panier
                            </Button>
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIProductAssistantModal;