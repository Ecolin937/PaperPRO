import React, { useState } from 'react';
import Button from './Button';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: string | null;
  onSubmitRequest?: (data: { firstName: string, lastName: string, email: string, phone: string, plan: 'PREMIUM' | 'VIP+' }) => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, plan, onSubmitRequest }) => {
  const [step, setStep] = useState<'confirm' | 'processing' | 'success'>('confirm');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: ''
  });

  if (!isOpen || !plan) return null;

  const isVip = plan === 'VIP+';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simuler un délai réseau
    setTimeout(() => {
      if (onSubmitRequest && (plan === 'PREMIUM' || plan === 'VIP+')) {
        onSubmitRequest({
          ...formData,
          plan: plan as 'PREMIUM' | 'VIP+'
        });
      }
      setStep('success');
    }, 1500);
  };

  const handleClose = () => {
    setStep('confirm');
    setFormData({ firstName: '', lastName: '', phone: '', email: '' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black bg-opacity-70 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
      <div className={`rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative flex flex-col animate-scale-in border-2 ${isVip ? 'bg-gray-900 border-yellow-500 text-white' : 'bg-white border-indigo-100 text-gray-900'}`}>
        
        <button
          onClick={handleClose}
          className={`absolute top-4 right-4 z-20 rounded-full p-2 transition-all ${isVip ? 'text-gray-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className={`p-8 text-center ${isVip ? 'bg-gradient-to-b from-yellow-900/20 to-transparent' : 'bg-indigo-50'}`}>
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl shadow-xl ${isVip ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' : 'bg-white text-indigo-600'}`}>
            {isVip ? '👑' : '💎'}
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-2">PaperPRO {plan}</h2>
          <p className={`text-sm font-medium ${isVip ? 'text-yellow-400' : 'text-indigo-600'}`}>
            {isVip ? 'L\'expérience ultime.' : 'Le choix de l\'excellence.'}
          </p>
        </div>

        <div className="p-8">
          {step === 'confirm' && (
            <form onSubmit={handleConfirm} className="space-y-4">
              <p className={`text-sm leading-relaxed text-center mb-6 ${isVip ? 'text-gray-300' : 'text-gray-600'}`}>
                Pour initier votre dossier d'adhésion <strong>{plan}</strong>, merci de compléter vos informations personnelles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-widest mb-2 ${isVip ? 'text-gray-500' : 'text-gray-400'}`}>Prénom</label>
                  <input 
                    type="text" 
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-xl border-2 outline-none focus:ring-2 transition-all ${isVip ? 'bg-gray-800 border-gray-700 text-white focus:border-yellow-500' : 'bg-white border-gray-200 focus:border-indigo-500'}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-widest mb-2 ${isVip ? 'text-gray-500' : 'text-gray-400'}`}>Nom</label>
                  <input 
                    type="text" 
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-xl border-2 outline-none focus:ring-2 transition-all ${isVip ? 'bg-gray-800 border-gray-700 text-white focus:border-yellow-500' : 'bg-white border-gray-200 focus:border-indigo-500'}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-widest mb-2 ${isVip ? 'text-gray-500' : 'text-gray-400'}`}>Numéro de Téléphone</label>
                <input 
                  type="tel" 
                  name="phone"
                  required
                  placeholder="+33 6..."
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-xl border-2 outline-none focus:ring-2 transition-all ${isVip ? 'bg-gray-800 border-gray-700 text-white focus:border-yellow-500' : 'bg-white border-gray-200 focus:border-indigo-500'}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-widest mb-2 ${isVip ? 'text-gray-500' : 'text-gray-400'}`}>Email Professionnel</label>
                <input 
                  type="email" 
                  name="email"
                  required
                  placeholder="nom@exemple.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-xl border-2 outline-none focus:ring-2 transition-all ${isVip ? 'bg-gray-800 border-gray-700 text-white focus:border-yellow-500' : 'bg-white border-gray-200 focus:border-indigo-500'}`}
                />
              </div>

              <Button 
                type="submit"
                className={`w-full py-4 text-lg font-black uppercase tracking-widest shadow-lg mt-4 ${isVip ? 'bg-gradient-to-r from-yellow-500 to-yellow-400 text-black hover:from-yellow-400 hover:to-yellow-300 border-0' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
              >
                Envoyer la demande
              </Button>
            </form>
          )}

          {step === 'processing' && (
            <div className="text-center py-8">
              <div className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4 ${isVip ? 'border-yellow-500' : 'border-indigo-600'}`}></div>
              <p className={`font-bold animate-pulse ${isVip ? 'text-yellow-400' : 'text-indigo-600'}`}>Traitement sécurisé...</p>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center space-y-6 py-4 animate-scale-in">
              <div className="text-6xl">📨</div>
              <div>
                <h3 className="text-2xl font-black mb-2">Demande Envoyée</h3>
                <div className={`p-4 rounded-xl border text-left text-sm space-y-3 ${isVip ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-indigo-50 border-indigo-100 text-gray-700'}`}>
                  <p>
                    Une sollicitation de membre <strong>{plan}</strong> a été envoyée à nos experts PaperPRO.
                  </p>
                  <p>
                    L'analyse de votre dossier et la vérification de vos informations peuvent prendre <strong>plusieurs jours</strong>.
                  </p>
                  <p>
                    Vous serez notifié par email dès que votre statut sera validé.
                  </p>
                </div>
              </div>
              <Button onClick={handleClose} variant="outline" className={`w-full py-3 ${isVip ? 'border-yellow-500 text-yellow-500 hover:bg-yellow-500/10' : ''}`}>
                J'ai compris
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;