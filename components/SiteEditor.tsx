import React, { useState } from 'react';
import { SiteConfig, CustomButton } from '../types';
import Button from './Button';

interface SiteEditorProps {
  isOpen: boolean;
  onClose: () => void;
  config: SiteConfig;
  onUpdateConfig: (newConfig: SiteConfig) => void;
}

const SiteEditor: React.FC<SiteEditorProps> = ({ isOpen, onClose, config, onUpdateConfig }) => {
  const [localConfig, setLocalConfig] = useState<SiteConfig>(config);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalConfig(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setLocalConfig(prev => ({ ...prev, [name]: checked }));
  };

  // Gestion des boutons personnalisés
  const addCustomButton = () => {
    const newBtn: CustomButton = {
      id: Date.now().toString(),
      label: 'Nouveau Bouton',
      url: '#',
      style: 'primary'
    };
    setLocalConfig(prev => ({
      ...prev,
      customButtons: [...prev.customButtons, newBtn]
    }));
  };

  const updateCustomButton = (id: string, field: keyof CustomButton, value: string) => {
    setLocalConfig(prev => ({
      ...prev,
      customButtons: prev.customButtons.map(btn => 
        btn.id === id ? { ...btn, [field]: value } : btn
      )
    }));
  };

  const removeCustomButton = (id: string) => {
    setLocalConfig(prev => ({
      ...prev,
      customButtons: prev.customButtons.filter(btn => btn.id !== id)
    }));
  };

  const handleSave = () => {
    onUpdateConfig(localConfig);
    alert("Modifications sauvegardées !");
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl z-[250] overflow-y-auto border-l border-gray-200 animate-slide-in-right">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-900 text-white">
        <h2 className="text-xl font-black uppercase tracking-widest">Éditeur de Site</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
      </div>

      <div className="p-6 space-y-8">
        
        {/* Section Bannières */}
        <div>
          <h3 className="text-sm font-black text-indigo-600 uppercase mb-4 border-b pb-2">Haut de Page (Bannière)</h3>
          <div className="space-y-4">
             <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="showHeroBanner" 
                  name="showHeroBanner" 
                  checked={localConfig.showHeroBanner}
                  onChange={handleCheckboxChange}
                  className="w-5 h-5 accent-indigo-600"
                />
                <label htmlFor="showHeroBanner" className="font-bold text-gray-700 text-sm">Afficher la barre rouge</label>
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 mb-1">Texte de la barre rouge</label>
               <input 
                 type="text" 
                 name="heroBannerText" 
                 value={localConfig.heroBannerText} 
                 onChange={handleChange}
                 className="w-full border p-2 rounded"
               />
             </div>
          </div>
        </div>

        {/* Section Hero Textes */}
        <div>
          <h3 className="text-sm font-black text-indigo-600 uppercase mb-4 border-b pb-2">Textes d'Accueil</h3>
          <div className="space-y-4">
             <div>
               <label className="block text-xs font-bold text-gray-500 mb-1">Titre Principal (ex: PaperPRO)</label>
               <input 
                 type="text" 
                 name="heroTitle" 
                 value={localConfig.heroTitle} 
                 onChange={handleChange}
                 className="w-full border p-2 rounded"
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 mb-1">Sous-titre</label>
               <textarea 
                 name="heroSubtitle" 
                 value={localConfig.heroSubtitle} 
                 onChange={handleChange}
                 className="w-full border p-2 rounded h-24"
               />
             </div>
          </div>
        </div>

        {/* Section Boutons Personnalisés */}
        <div>
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h3 className="text-sm font-black text-indigo-600 uppercase">Boutons d'Action</h3>
            <button onClick={addCustomButton} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold hover:bg-green-200">+ Ajouter</button>
          </div>
          
          <div className="space-y-4">
            {localConfig.customButtons.length === 0 && <p className="text-xs text-gray-400 italic">Aucun bouton personnalisé.</p>}
            
            {localConfig.customButtons.map((btn) => (
              <div key={btn.id} className="bg-gray-50 p-3 rounded-lg border border-gray-200 relative group">
                <button 
                  onClick={() => removeCustomButton(btn.id)}
                  className="absolute top-2 right-2 text-red-400 hover:text-red-600 font-bold"
                >
                  🗑️
                </button>
                <div className="space-y-2 pr-6">
                  <input 
                    type="text" 
                    value={btn.label} 
                    onChange={(e) => updateCustomButton(btn.id, 'label', e.target.value)}
                    placeholder="Texte du bouton"
                    className="w-full text-sm font-bold border-b bg-transparent outline-none pb-1"
                  />
                  <input 
                    type="text" 
                    value={btn.url} 
                    onChange={(e) => updateCustomButton(btn.id, 'url', e.target.value)}
                    placeholder="Lien (https://...)"
                    className="w-full text-xs text-blue-600 border-b bg-transparent outline-none pb-1"
                  />
                  <select 
                    value={btn.style}
                    onChange={(e) => updateCustomButton(btn.id, 'style', e.target.value)}
                    className="text-xs bg-white border rounded p-1"
                  >
                    <option value="primary">Style Plein (Couleur)</option>
                    <option value="outline">Style Contour (Bordure)</option>
                    <option value="ghost">Style Fantôme (Texte seul)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t">
          <Button onClick={handleSave} className="w-full py-3 font-black uppercase tracking-widest bg-green-600 hover:bg-green-700">
            Enregistrer les modifications
          </Button>
          <p className="text-center text-xs text-gray-400 mt-2">Les changements sont appliqués immédiatement.</p>
        </div>
      </div>
    </div>
  );
};

export default SiteEditor;