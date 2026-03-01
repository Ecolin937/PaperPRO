import React, { useState } from 'react';
import { CartItem, ProductOptions } from '../types';
import Button from './Button';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, options: ProductOptions, quantity: number) => void;
  onRemoveItem: (productId: string, options: ProductOptions) => void;
  onCheckout: (customerInfo: { firstName: string, lastName: string, phone: string, email: string }) => void;
}

const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  // Steps: cart -> info -> verify
  const [step, setStep] = useState<'cart' | 'info' | 'verify'>('cart');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });

  if (!isOpen) return null;

  const total = cartItems.reduce((sum, item) => sum + item.unitPriceWithExtras * item.quantity, 0);

  // Vérifie si le panier contient UNIQUEMENT des articles 15cm
  const isOnly15cm = cartItems.length > 0 && cartItems.every(item => item.id === 'classic-15cm');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const goToVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('verify');
  };

  const handleFinalSubmit = () => {
    onCheckout(formData);
  };

  const resetAndClose = () => {
    setStep('cart');
    onClose();
  };

  const renderContent = () => {
    switch (step) {
      case 'cart':
        return (
          <>
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-6xl mb-4 block opacity-20">📭</span>
                  <p className="text-gray-400 font-medium italic">Votre commande est vide pour le moment.</p>
                </div>
              ) : (
                cartItems.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex items-start space-x-4 border-b border-gray-50 pb-6 last:border-b-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-xl shadow-sm border border-gray-100"
                    />
                    <div className="flex-grow">
                      <h3 className="font-bold text-gray-900">{item.name}</h3>
                      <div className="flex flex-wrap gap-1 mt-1 mb-2">
                        <span className="text-[10px] px-2 py-0.5 bg-gray-100 rounded-full text-gray-600 uppercase font-black tracking-tight">Couleur: {item.selectedOptions.color}</span>
                        {item.selectedOptions.isPaperSpeed && <span className="text-[10px] px-2 py-0.5 bg-indigo-100 rounded-full text-indigo-700 uppercase font-black tracking-tight">PaperSPEED</span>}
                        {item.selectedOptions.isPaperProMax && <span className="text-[10px] px-2 py-0.5 bg-purple-100 rounded-full text-purple-700 uppercase font-black tracking-tight">PaperPRO MAX</span>}
                        {item.selectedOptions.isNewCustomer && <span className="text-[10px] px-2 py-0.5 bg-yellow-100 rounded-full text-yellow-800 uppercase font-black tracking-tight animate-pulse">Offre Nouveau Client</span>}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-black text-indigo-600">{item.unitPriceWithExtras.toFixed(0)} feuilles / unité</p>
                        <div className="flex items-center space-x-2 bg-gray-50 rounded-lg p-1 border border-gray-100">
                          <button
                            onClick={() => onUpdateQuantity(item.id, item.selectedOptions, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 hover:text-indigo-600 transition-colors"
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, item.selectedOptions, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 hover:text-indigo-600 transition-colors"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.id, item.selectedOptions)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1H9a1 1 0 00-1 1v3m3 0h6" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="border-t p-6 bg-gray-50 rounded-b-2xl">
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-500 font-black uppercase tracking-widest text-sm">Total de l'échange</span>
                <span className="text-3xl font-black text-gray-900">{total.toFixed(0)} <span className="text-sm font-medium text-gray-400">feuilles</span></span>
              </div>
              <Button 
                onClick={() => setStep('info')} 
                className="w-full py-4 shadow-xl text-lg font-black" 
                disabled={cartItems.length === 0}
              >
                Poursuivre la commande
              </Button>
            </div>
          </>
        );

      case 'info':
        return (
          <form onSubmit={goToVerify} className="flex-grow flex flex-col">
            <div className="flex-grow p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Prénom</label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Téléphone</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
            <div className="border-t p-6 bg-gray-50 rounded-b-2xl flex gap-3">
              <Button type="button" variant="secondary" onClick={() => setStep('cart')} className="w-1/3">Retour</Button>
              <Button type="submit" className="w-2/3 shadow-xl font-black">Vérifier mes infos</Button>
            </div>
          </form>
        );

      case 'verify':
        return (
          <div className="flex-grow flex flex-col">
             <div className="flex-grow p-6 overflow-y-auto">
               <h3 className="text-xl font-black text-gray-900 mb-4">Récapitulatif de commande</h3>
               
               <div className="bg-indigo-50 p-4 rounded-xl mb-6">
                 <p className="font-bold text-indigo-900">{formData.firstName} {formData.lastName}</p>
                 <p className="text-sm text-indigo-700">{formData.email}</p>
                 <p className="text-sm text-indigo-700">{formData.phone}</p>
               </div>

               <div className="space-y-2 mb-6">
                  {cartItems.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                       <span>{item.quantity}x {item.name}</span>
                       <span className="font-bold">{(item.unitPriceWithExtras * item.quantity).toFixed(0)} f.</span>
                    </div>
                  ))}
               </div>

               <div className="flex justify-between items-center border-t border-gray-200 pt-4">
                  <span className="font-black text-xl">Total</span>
                  <span className="font-black text-xl text-indigo-600">{total.toFixed(0)} feuilles</span>
               </div>
               
               {isOnly15cm && (
                 <div className="mt-6 bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-yellow-800 text-sm">
                   <strong>Note importante :</strong> Comme vous avez sélectionné uniquement l'accordéon découverte 15cm, votre statut de nouveau client sera rigoureusement vérifié par nos experts avant l'expédition.
                 </div>
               )}
             </div>

             <div className="border-t p-6 bg-gray-50 rounded-b-2xl flex flex-col gap-3">
               <Button onClick={handleFinalSubmit} className="w-full py-4 shadow-xl font-black bg-green-600 hover:bg-green-700">
                 Confirmer définitivement ma commande
               </Button>
               <Button type="button" variant="ghost" onClick={() => setStep('info')} className="w-full text-sm">
                 Modifier mes informations
               </Button>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col animate-scale-in">
        <div className="flex justify-between items-center border-b p-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900">
              {step === 'cart' ? 'Ma Commande' : step === 'info' ? 'Mes Coordonnées' : 'Confirmation'}
            </h2>
            <p className="text-sm text-gray-500">
              Étape {step === 'cart' ? '1' : step === 'info' ? '2' : '3'} sur 3
            </p>
          </div>
          <button 
            onClick={resetAndClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Fermer le panier"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {renderContent()}
      </div>
    </div>
  );
};

export default CartModal;