import { GoogleGenAI } from "@google/genai";
import { GEMINI_TEXT_MODEL, GEMINI_IMAGE_MODEL, INITIAL_PRODUCTS } from '../constants';
import { Product } from '../types';

export async function generateCustomAccordionDescription(prompt: string): Promise<string> {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const systemInstruction = `Tu es un assistant créatif pour PaperPRO. Génère une description produit séduisante pour un accordéon en papier personnalisé. Réponds en français.`;
    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: `Décris un accordéon en papier personnalisé : "${prompt}".`,
      config: { systemInstruction, temperature: 0.8 },
    });
    return response.text || "Description non disponible.";
  } catch (error) {
    throw new Error("Erreur lors de la génération de la description.");
  }
}

export async function generateAccordionImage(prompt: string): Promise<string> {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_IMAGE_MODEL,
      contents: {
        parts: [{ text: `A high-quality studio photography of a handcrafted paper accordion. Style: ${prompt}. Professional lighting, white background, detailed paper texture, elegant folding.` }]
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Aucune image générée.");
  } catch (error) {
    console.error("Image generation error:", error);
    throw new Error("Erreur lors de la génération de l'image.");
  }
}

interface RecommendedProduct {
  id: string;
  name: string;
  reason: string;
}

export async function recommendProducts(userPrompt: string): Promise<RecommendedProduct[]> {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Préparer une liste des produits disponibles pour l'IA
  const productList = INITIAL_PRODUCTS.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category,
    subCategory: p.subCategory,
    price: p.price,
    isVip: p.isVip // Important pour ne pas recommander aux non-VIP
  }));

  const systemInstruction = `Tu es un assistant expert en accordéons en papier pour PaperPRO. Ton rôle est de recommander 1 à 3 produits de notre catalogue en fonction des besoins du client. Pour chaque recommandation, tu dois justifier le choix. Ne recommande JAMAIS d'articles VIP+ si le client ne le demande pas explicitement ou ne mentionne pas qu'il est VIP. Ne recommande QUE des produits existants. Le client n'est pas VIP par défaut.`;

  const prompt = `Le client a exprimé le besoin suivant : "${userPrompt}".
  Voici notre catalogue de produits (ne pas recommander des produits VIP+ sauf si le client est VIP ou le demande) :
  ${JSON.stringify(productList.filter(p => !p.isVip), null, 2)}
  
  Basé sur ce catalogue et les préférences du client, recommande 1 à 3 produits pertinents en fournissant le 'id', le 'name' et une 'reason' (raison) concise.
  Format de la réponse attendue (JSON array):
  [
    { "id": "produit-id-1", "name": "Nom du Produit 1", "reason": "Pourquoi ce produit correspond." },
    { "id": "produit-id-2", "name": "Nom du Produit 2", "reason": "Pourquoi ce produit correspond." }
  ]
  Si le client mentionne être VIP ou demande des articles VIP, alors tu peux inclure les produits VIP+.
  `;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    });

    const jsonString = response.text.trim();
    const recommendations: RecommendedProduct[] = JSON.parse(jsonString);

    // Filtrer pour s'assurer que seuls les produits existants et non VIP (sauf si VIP est demandé) sont inclus
    return recommendations.filter(rec => 
      INITIAL_PRODUCTS.some(p => p.id === rec.id && (!p.isVip || userPrompt.toLowerCase().includes('vip')))
    );

  } catch (error) {
    console.error("Product recommendation error:", error);
    throw new Error("Erreur lors de la génération des recommandations de produits.");
  }
}