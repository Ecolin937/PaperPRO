
import React, { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartModal from './components/CartModal';
import AuthModal from './components/AuthModal';
import PromoModal from './components/PromoModal';
import CookieConsent from './components/CookieConsent';
import ThemeModal from './components/ThemeModal';
import VipUpsellModal from './components/VipUpsellModal';
import AIProductAssistantModal from './components/AIProductAssistantModal';
import SiteEditor from './components/SiteEditor'; 
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import CustomAccordionCreator from './pages/CustomAccordionCreator';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';
import UserDashboardPage from './pages/UserDashboardPage';
import ArcadePage from './pages/ArcadePage';
import { Page, Product, CartItem, User, ProductOptions, Order, SubscriptionRequest, SiteConfig } from './types';
import { authService } from './services/authService';
import { dbService } from './services/dbService';
import { INITIAL_PRODUCTS } from './constants';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  
  // ÉTAT GLOBAL SYNCHRONISÉ AVEC LE SERVEUR
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  // User State
  const [user, setUser] = useState<User | null>(null);
  
  // UI States
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isPromoOpen, setIsPromoOpen] = useState<boolean>(false);
  const [isThemeOpen, setIsThemeOpen] = useState<boolean>(false);
  const [isVipUpsellOpen, setIsVipUpsellOpen] = useState<boolean>(false);
  const [isAIProductAssistantOpen, setIsAIProductAssistantOpen] = useState<boolean>(false);
  const [isSiteEditorOpen, setIsSiteEditorOpen] = useState(false);
  
  const [notification, setNotification] = useState<string | null>(null);

  // Configuration du site
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({
    heroTitle: 'Paper<span class="text-indigo-400">PRO</span>',
    heroSubtitle: "Plier, Déployer, Émerveiller.",
    heroBannerText: "🚨 Bientôt : GRANDES SOLDES PaperPRO ! Jusqu'à -80% sur toute la gamme ! 🚨",
    showHeroBanner: true,
    customButtons: []
  });

  // Theme State
  const [themeHue, setThemeHue] = useState(244);
  const [themeSat, setThemeSat] = useState('65%');
  const [themeRadius, setThemeRadius] = useState('1rem');
  
  const currentTier = user ? user.tier : 'FREE';

  // --- INITIALIZATION (Sync Temps Réel avec le Serveur) ---
  useEffect(() => {
    // 1. Écouter les changements de produits sur le serveur
    const unsubProducts = dbService.subscribeToProducts((updatedProducts) => {
      setProducts(updatedProducts);
    });

    // 2. Écouter TOUTES les commandes du serveur (pour l'admin)
    const unsubOrders = dbService.subscribeToAllOrders((orders) => {
      setAllOrders(orders);
    });

    // 3. Charger la config locale
    const savedConfig = localStorage.getItem('paperpro_site_config');
    if (savedConfig) setSiteConfig(JSON.parse(savedConfig));

    // 4. Écouter l'authentification
    const unsubAuth = authService.subscribeToAuthChanges((currentUser) => {
      setUser(currentUser);
    });

    return () => {
      unsubProducts();
      unsubOrders();
      unsubAuth();
    };
  }, []);

  // Appliquer le thème
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--theme-hue', themeHue.toString());
    document.documentElement.style.setProperty('--theme-sat', themeSat);
    document.documentElement.style.setProperty('--theme-radius', themeRadius);
  }, [themeHue, themeSat, themeRadius]);

  // --- HANDLERS ---
  
  const handleUpdateProduct = async (updatedProduct: Product) => {
    // Sauvegarde sur le serveur
    await dbService.updateGlobalProduct(updatedProduct);
    setNotification("Produit mis à jour sur le serveur !");
  };

  const handleCheckout = async (customerInfo: { firstName: string, lastName: string, phone: string, email: string }) => {
    const total = cartItems.reduce((sum, item) => sum + item.unitPriceWithExtras * item.quantity, 0);

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      customer: customerInfo,
      items: [...cartItems],
      total: total,
      status: 'pending'
    };

    // ENVOI AU SERVEUR CLOUD
    await dbService.saveOrder(newOrder);

    alert(`Merci ${customerInfo.firstName} ! Votre commande est envoyée au serveur et apparaîtra sur le panneau admin.`);
    setCartItems([]);
    setIsCartOpen(false);
  };

  const handleUpdateOrderStatus = async (id: string, status: Order['status']) => {
    await dbService.updateOrderStatus(id, status);
    setNotification(`Commande ${status === 'completed' ? 'terminée' : 'mise à jour'} !`);
  };

  const handleLogin = (loggedInUser: User) => {
      setUser(loggedInUser);
      setNotification(`Bienvenue, ${loggedInUser.name} !`);
  };

  const handleLogout = async () => {
      await authService.logout();
      setUser(null);
      setCurrentPage(Page.Home);
      setNotification("À bientôt !");
  };

  const handleNavigate = useCallback((page: Page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = useCallback((product: Product, options: ProductOptions, finalPrice: number) => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => 
        item.id === product.id && 
        JSON.stringify(item.selectedOptions) === JSON.stringify(options)
      );

      if (existingItemIndex > -1) {
        const newItems = [...prevItems];
        newItems[existingItemIndex] = { 
          ...newItems[existingItemIndex], 
          quantity: newItems[existingItemIndex].quantity + 1 
        };
        return newItems;
      } else {
        return [...prevItems, { 
          ...product, 
          quantity: 1, 
          selectedOptions: options,
          unitPriceWithExtras: finalPrice
        }];
      }
    });
    setNotification(`${product.name} ajouté !`);
    setIsCartOpen(true);
  }, []);

  const handleUpdateQuantity = useCallback((cartItemId: string, options: ProductOptions, quantity: number) => {
    setCartItems((prevItems) => {
      if (quantity <= 0) {
        return prevItems.filter((item) => !(item.id === cartItemId && JSON.stringify(item.selectedOptions) === JSON.stringify(options)));
      }
      return prevItems.map((item) =>
        (item.id === cartItemId && JSON.stringify(item.selectedOptions) === JSON.stringify(options))
          ? { ...item, quantity: quantity } 
          : item
      );
    });
  }, []);

  const handleRemoveItem = useCallback((cartItemId: string, options: ProductOptions) => {
    setCartItems((prevItems) => prevItems.filter((item) => !(item.id === cartItemId && JSON.stringify(item.selectedOptions) === JSON.stringify(options))));
  }, []);

  const handleUpdateSiteConfig = (newConfig: SiteConfig) => {
    setSiteConfig(newConfig);
    localStorage.setItem('paperpro_site_config', JSON.stringify(newConfig));
  };

  const renderPage = () => {
    switch (currentPage) {
      case Page.Home:
        return (
          <HomePage 
            onNavigate={handleNavigate} 
            onAddToCart={handleAddToCart} 
            onOpenTheme={() => (currentTier === 'VIP+' ? setIsThemeOpen(true) : setIsVipUpsellOpen(true))}
            onNewSubscriptionRequest={(data) => { /* Géré via modal/auth dans cette version */ }}
            userTier={currentTier}
            user={user}
            onOpenAuth={() => setIsAuthOpen(true)}
            siteConfig={siteConfig}
          />
        );
      case Page.Shop:
        return (
          <ShopPage 
            products={products} 
            userTier={currentTier}
            onAddToCart={handleAddToCart} 
            onOpenAIProductAssistant={() => setIsAIProductAssistantOpen(true)}
          />
        );
      case Page.Admin:
        return (
          <AdminPage 
            orders={allOrders} // Reçoit toutes les commandes du Cloud
            products={products} // Reçoit les produits du Cloud
            onUpdateProduct={handleUpdateProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            subscriptionRequests={user?.subscriptionRequests || []}
          />
        );
      case Page.UserDashboard:
        return (
          <UserDashboardPage
            user={user}
            userTier={currentTier}
            orders={allOrders.filter(o => o.customer.email === user?.email)}
            onCancelSubscription={() => {}}
          />
        );
      case Page.Arcade:
        return <ArcadePage user={user} userTier={currentTier} onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} onAddToCart={handleAddToCart} onOpenTheme={() => {}} onNewSubscriptionRequest={() => {}} userTier={currentTier} user={user} onOpenAuth={() => {}} siteConfig={siteConfig} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header onNavigate={handleNavigate} cartItems={cartItems} onToggleCart={() => setIsCartOpen(!isCartOpen)} user={user} userTier={currentTier} onOpenAuth={() => setIsAuthOpen(true)} onLogout={handleLogout} />
      
      {notification && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[200] bg-indigo-600 text-white px-6 py-3 rounded-full shadow-2xl font-bold animate-bounce-in">
          <span>{notification}</span>
        </div>
      )}

      <main className="flex-grow bg-white">{renderPage()}</main>
      <Footer onNavigate={handleNavigate} />

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cartItems={cartItems} onUpdateQuantity={handleUpdateQuantity} onRemoveItem={handleRemoveItem} onCheckout={handleCheckout} />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onLogin={handleLogin} />
      <PromoModal isOpen={isPromoOpen} onClose={() => setIsPromoOpen(false)} onNavigateToShop={() => { setIsPromoOpen(false); handleNavigate(Page.Shop); }} />
      <ThemeModal isOpen={isThemeOpen} onClose={() => setIsThemeOpen(false)} currentHue={themeHue} currentRadius={themeRadius} onUpdateTheme={(h, s, r) => { setThemeHue(h); setThemeSat(s); setThemeRadius(r); }} />
      <VipUpsellModal isOpen={isVipUpsellOpen} onClose={() => setIsVipUpsellOpen(false)} onUpgrade={() => { setIsVipUpsellOpen(false); const el = document.getElementById('abonnements'); el?.scrollIntoView({ behavior: 'smooth' }); }} />
      <AIProductAssistantModal isOpen={isAIProductAssistantOpen} onClose={() => setIsAIProductAssistantOpen(false)} onAddToCart={handleAddToCart} onViewProductDetails={() => {}} />
      <SiteEditor isOpen={isSiteEditorOpen} onClose={() => setIsSiteEditorOpen(false)} config={siteConfig} onUpdateConfig={handleUpdateSiteConfig} />
      <CookieConsent />
    </div>
  );
};

export default App;
