import React, { useState } from 'react';
import Button from './Button';
import { User } from '../types';
import { authService } from '../services/authService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let user: User;
      
      if (mode === 'register') {
        if (!formData.name || !formData.email || !formData.password) {
          throw new Error("Veuillez remplir tous les champs obligatoires.");
        }
        // Appel asynchrone vers Firebase
        user = await authService.register(formData.email, formData.password, formData.name, formData.phone);
        alert("Compte créé avec succès ! Bienvenue chez PaperPRO.");
      } else {
        // Appel asynchrone vers Firebase
        user = await authService.login(formData.email, formData.password);
      }

      onLogin(user);
      onClose();
      // Reset form
      setFormData({ email: '', password: '', name: '', phone: '' });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Une erreur est survenue. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative p-8 animate-scale-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-6">
          <h2 className="text-3xl font-black text-indigo-900 mb-2">
            {mode === 'login' ? 'Connexion PaperPRO' : 'Créer un Compte'}
          </h2>
          <p className="text-gray-500">
            {mode === 'login' ? 'Retrouvez vos commandes et avantages.' : 'Rejoignez l\'élite des plieurs.'}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`flex-1 py-2 font-bold text-sm uppercase tracking-wide ${mode === 'login' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400'}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Se Connecter
          </button>
          <button
            className={`flex-1 py-2 font-bold text-sm uppercase tracking-wide ${mode === 'register' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400'}`}
            onClick={() => { setMode('register'); setError(''); }}
          >
            S'inscrire
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="animate-fade-in">
               <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Votre Nom</label>
               <input 
                 type="text" 
                 name="name"
                 value={formData.name}
                 onChange={handleChange}
                 required
                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                 placeholder="Jean Dupont"
               />
            </div>
          )}

          <div>
             <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email</label>
             <input 
               type="email" 
               name="email"
               value={formData.email}
               onChange={handleChange}
               required
               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
               placeholder="vous@email.com"
             />
          </div>

          <div>
             <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Mot de passe</label>
             <input 
               type="password" 
               name="password"
               value={formData.password}
               onChange={handleChange}
               required
               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
               placeholder="••••••••"
             />
          </div>

          {mode === 'register' && (
            <div className="animate-fade-in">
               <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Téléphone (Optionnel)</label>
               <input 
                 type="tel" 
                 name="phone"
                 value={formData.phone}
                 onChange={handleChange}
                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                 placeholder="+33 6..."
               />
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg font-bold text-center">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full py-4 shadow-lg font-black uppercase tracking-widest mt-4" disabled={loading}>
            {loading ? 'Connexion à la base de données...' : (mode === 'login' ? 'Accéder à mon compte' : 'Créer mon compte')}
          </Button>
        </form>

        <p className="mt-8 text-xs text-center text-gray-400 leading-relaxed">
          En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité PaperPRO.
        </p>
      </div>
    </div>
  );
};

export default AuthModal;