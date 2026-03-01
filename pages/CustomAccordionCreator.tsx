import React, { useState, useCallback } from 'react';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateCustomAccordionDescription, generateAccordionImage } from '../services/geminiService';

const CustomAccordionCreator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedDescription, setGeneratedDescription] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError("Veuillez entrer une description pour votre accordéon.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedDescription('');
    setGeneratedImage(null);

    try {
      // On lance les deux générations en parallèle
      const [description, imageUrl] = await Promise.all([
        generateCustomAccordionDescription(prompt),
        generateAccordionImage(prompt)
      ]);
      setGeneratedDescription(description);
      setGeneratedImage(imageUrl);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Une erreur est survenue lors de la génération.");
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <div className="text-center mb-12">
        <h2 className="text-5xl font-black text-indigo-950 mb-4 tracking-tighter">
          Studio de Création PaperPRO
        </h2>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto font-light leading-relaxed">
          Décrivez votre vision, notre IA génère le visuel et le concept de votre accordéon unique.
        </p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
        <div className="mb-8">
          <label htmlFor="custom-prompt" className="block text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">
            Concept Artistique
          </label>
          <textarea
            id="custom-prompt"
            className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl text-gray-800 resize-none min-h-[150px] transition-all text-lg font-light outline-none"
            placeholder="Ex: Un accordéon en papier avec des motifs de vagues japonaises bleues et des bordures en argent..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          ></textarea>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-5 text-xl font-black shadow-lg shadow-indigo-100 transform hover:scale-[1.01] active:scale-[0.99]"
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-3">
              <LoadingSpinner />
              <span>Génération en cours...</span>
            </div>
          ) : 'Générer mon Chef-d\'œuvre'}
        </Button>

        {error && (
          <div className="bg-red-50 border-2 border-red-100 text-red-600 px-6 py-4 rounded-2xl mt-8 font-bold flex items-center space-x-3">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {(generatedDescription || generatedImage) && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10 animate-fade-in">
            <div className="space-y-6">
              <div className="aspect-square bg-gray-100 rounded-3xl overflow-hidden shadow-inner border border-gray-50">
                {generatedImage ? (
                  <img src={generatedImage} alt="Preview IA" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 italic">
                    Génération de l'image...
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col">
              <h3 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">Votre Concept Sur-Mesure</h3>
              <div className="flex-grow bg-indigo-50/30 p-8 rounded-3xl border border-indigo-100 mb-8">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed italic text-lg">
                  "{generatedDescription}"
                </p>
              </div>
              <Button 
                variant="primary" 
                className="w-full py-5 text-lg font-black uppercase tracking-widest shadow-xl" 
                onClick={() => alert("Ce design unique a été enregistré. Notre artisan va étudier la faisabilité !")}
              >
                Commander ce design
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomAccordionCreator;