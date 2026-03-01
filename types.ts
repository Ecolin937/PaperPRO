
export enum Page {
  Home = 'home',
  Shop = 'shop',
  Custom = 'custom',
  About = 'about',
  Contact = 'contact',
  Admin = 'admin',
  UserDashboard = 'user-dashboard',
  Arcade = 'arcade',
}

export type ProductGroup = 'classic' | 'next-gen' | 'best-seller';

export interface ProductOptions {
  color: 'Vert' | 'Rose' | 'Bleu' | 'Blanc';
  isPaperSpeed: boolean;
  isPaperProMax: boolean;
  isNewCustomer?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  category: ProductGroup;
  subCategory?: string;
  deliveryTime?: string;
  isVip?: boolean;
  isPremium?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  selectedOptions: ProductOptions;
  unitPriceWithExtras: number;
}

export interface Order {
  id: string;
  date: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  items: CartItem[];
  total: number;
  status: 'pending' | 'validated' | 'completed';
}

export type MemberTier = 'FREE' | 'PREMIUM' | 'VIP+';

export interface SubscriptionRequest {
  id: string;
  plan: 'PREMIUM' | 'VIP+';
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

// Mise à jour de l'interface User pour supporter le compte complet
export interface User {
  id: string;
  email: string;
  name: string;
  // Le mot de passe n'est plus stocké ici, Firebase Auth s'en occupe de manière sécurisée
  phone?: string;
  tier: MemberTier;
  orders: Order[];
  subscriptionRequests: SubscriptionRequest[];
  provider: 'email' | 'google' | 'apple' | 'facebook';
  minecraftTrialUsed?: boolean; // Sauvegardé dans la base de données réelle
}

// --- NOUVEAUX TYPES POUR L'ÉDITEUR ---

export interface CustomButton {
  id: string;
  label: string;
  url: string; // Lien externe ou interne
  style: 'primary' | 'outline' | 'ghost';
}

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroBannerText: string; // Texte de la barre rouge
  showHeroBanner: boolean;
  customButtons: CustomButton[];
}
