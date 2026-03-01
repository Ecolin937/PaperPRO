
import React, { useState, useMemo } from 'react';
import { Order, SubscriptionRequest, Product } from '../types';
import Button from '../components/Button';

interface AdminPageProps {
  orders: Order[];
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  subscriptionRequests?: SubscriptionRequest[];
  onApproveSubscription?: (id: string) => void;
  onUpdateOrderStatus?: (id: string, status: Order['status']) => void;
}

type Tab = 'dashboard' | 'orders' | 'subscriptions' | 'products' | 'marketing';

const AdminPage: React.FC<AdminPageProps> = ({ orders, products, onUpdateProduct, subscriptionRequests = [], onApproveSubscription, onUpdateOrderStatus }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  // --- KPI CALCULATIONS ---
  const totalRevenue = useMemo(() => orders.reduce((acc, order) => acc + order.total, 0), [orders]);
  const pendingOrdersCount = useMemo(() => orders.filter(o => o.status === 'pending').length, [orders]);
  const completedOrdersCount = useMemo(() => orders.filter(o => o.status === 'completed').length, [orders]);
  const pendingSubsCount = useMemo(() => subscriptionRequests.filter(r => r.status === 'pending').length, [subscriptionRequests]);
  
  // Ventes par catégorie
  const salesByCategory = useMemo(() => {
    const stats: Record<string, number> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const cat = item.category;
        stats[cat] = (stats[cat] || 0) + item.quantity;
      });
    });
    return stats;
  }, [orders]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'paper-pro') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Mot de passe incorrect');
      setPassword('');
    }
  };

  const handleUpdateProductPrice = (product: Product, newPrice: number) => {
    onUpdateProduct({ ...product, price: newPrice });
  };

  const handleToggleProductVip = (product: Product) => {
    // Si on active VIP, on désactive Premium pour éviter les conflits visuels
    onUpdateProduct({ ...product, isVip: !product.isVip, isPremium: false });
  };

  const handleToggleProductPremium = (product: Product) => {
    // Si on active Premium, on désactive VIP
    onUpdateProduct({ ...product, isPremium: !product.isPremium, isVip: false });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-indigo-100 animate-scale-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              🔒
            </div>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Accès Restreint</h2>
            <p className="text-gray-500 text-sm mt-2">Veuillez vous identifier pour accéder au panneau de contrôle.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Mot de passe Administrateur</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="••••••••"
                autoFocus
              />
            </div>
            
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium text-center animate-bounce-in">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full py-3 shadow-lg font-black uppercase tracking-widest">
              Déverrouiller
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // --- RENDER CONTENT ---

  const renderSidebar = () => (
    <div className="w-full md:w-64 bg-white rounded-2xl shadow-lg border border-gray-100 p-4 h-fit sticky top-24">
      <div className="mb-6 px-2">
        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Menu</h3>
      </div>
      <nav className="space-y-2">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <span>📊</span> Vue d'ensemble
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <div className="flex items-center gap-3"><span>📦</span> Commandes</div>
          {pendingOrdersCount > 0 && <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{pendingOrdersCount}</span>}
        </button>
        <button 
          onClick={() => setActiveTab('subscriptions')}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'subscriptions' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <div className="flex items-center gap-3"><span>💎</span> Abonnements</div>
          {pendingSubsCount > 0 && <span className="bg-yellow-500 text-white text-[10px] px-2 py-0.5 rounded-full">{pendingSubsCount}</span>}
        </button>
        <button 
          onClick={() => setActiveTab('products')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <span>🏷️</span> Produits & Stocks
        </button>
        <button 
          onClick={() => setActiveTab('marketing')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'marketing' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <span>📢</span> Marketing
        </button>
      </nav>
      <div className="mt-8 pt-4 border-t border-gray-100">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setIsAuthenticated(false)}
          className="w-full text-red-500 border-red-200 hover:bg-red-50"
        >
          Déconnexion
        </Button>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-3xl p-6 text-white shadow-lg">
          <div className="text-indigo-100 text-sm font-bold uppercase tracking-wider mb-2">Chiffre d'Affaires Total</div>
          <div className="text-4xl font-black">{totalRevenue} f.</div>
          <div className="mt-4 text-xs bg-white/20 w-fit px-2 py-1 rounded-lg">Feuilles récoltées</div>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100">
           <div className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">État des Commandes</div>
           <div className="flex justify-between items-end">
             <div>
               <div className="text-4xl font-black text-gray-900">{pendingOrdersCount}</div>
               <div className="text-xs text-orange-500 font-bold">En attente</div>
             </div>
             <div className="text-right">
               <div className="text-2xl font-bold text-gray-400">{completedOrdersCount}</div>
               <div className="text-xs text-green-500 font-bold">Livrées</div>
             </div>
           </div>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100">
           <div className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Top Catégories</div>
           <div className="space-y-2 mt-4">
             {Object.entries(salesByCategory).map(([cat, count]) => (
               <div key={cat} className="flex items-center justify-between text-sm">
                 <span className="capitalize text-gray-600">{cat}</span>
                 <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      {/* Fixed: explicitly casting count to satisfy arithmetic operand type requirements */}
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(100, (count as any) * 5)}%` }}></div>
                    </div>
                    <span className="font-bold">{count}</span>
                 </div>
               </div>
             ))}
             {Object.keys(salesByCategory).length === 0 && <div className="text-gray-300 italic text-xs">Aucune donnée</div>}
           </div>
        </div>
      </div>
      
      {/* Recent Activity Mini-Feed */}
      <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
        <h3 className="text-xl font-black text-gray-900 mb-6">Activité Récente</h3>
        <div className="space-y-4">
          {orders.slice(0, 5).map(order => (
            <div key={order.id} className="flex items-center justify-between border-b border-gray-50 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center font-bold">
                  CMD
                </div>
                <div>
                  <div className="font-bold text-gray-800">Commande de {order.customer.firstName}</div>
                  <div className="text-xs text-gray-400">{new Date(order.date).toLocaleDateString()} • {order.total} feuilles</div>
                </div>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {order.status}
              </span>
            </div>
          ))}
          {orders.length === 0 && <div className="text-center text-gray-400 italic">Rien à signaler capitaine !</div>}
        </div>
      </div>
    </div>
  );

  const renderProductsManager = () => (
    <div className="space-y-6 animate-fade-in">
       <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black text-gray-900">Catalogue Produits</h3>
            <Button size="sm" onClick={() => alert("Fonctionnalité 'Ajouter' bientôt disponible !")} className="bg-gray-900 text-white">
              + Nouveau Produit
            </Button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="p-4 text-xs font-black uppercase text-gray-500">Produit</th>
                  <th className="p-4 text-xs font-black uppercase text-gray-500">Catégorie</th>
                  <th className="p-4 text-xs font-black uppercase text-gray-500">Prix (f.)</th>
                  <th className="p-4 text-xs font-black uppercase text-gray-500">Niveaux d'accès</th>
                  <th className="p-4 text-xs font-black uppercase text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={product.imageUrl} className="w-8 h-8 rounded object-cover bg-gray-200" alt="" />
                        <span className="font-bold text-sm text-gray-900">{product.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-gray-500 capitalize">{product.category}</td>
                    <td className="p-4">
                      <input 
                        type="number" 
                        value={product.price}
                        onChange={(e) => handleUpdateProductPrice(product, parseInt(e.target.value))}
                        className="w-16 px-2 py-1 border rounded text-sm font-bold text-indigo-600"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleToggleProductPremium(product)}
                          className={`text-[10px] font-black uppercase px-2 py-1 rounded-full border transition-all ${product.isPremium ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-gray-100 text-gray-400 border-gray-200 hover:bg-indigo-50'}`}
                          title="Rendre exclusif aux membres Premium"
                        >
                          PRO
                        </button>
                        <button 
                          onClick={() => handleToggleProductVip(product)}
                          className={`text-[10px] font-black uppercase px-2 py-1 rounded-full border transition-all ${product.isVip ? 'bg-black text-yellow-400 border-yellow-500' : 'bg-gray-100 text-gray-400 border-gray-200 hover:bg-yellow-50'}`}
                          title="Rendre exclusif aux membres VIP+"
                        >
                          VIP
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <button className="text-gray-400 hover:text-indigo-600 font-bold text-xs underline">
                        Éditer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
       </div>
    </div>
  );

  const renderMarketing = () => (
    <div className="space-y-6 animate-fade-in">
       <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
         <div className="relative z-10">
           <h3 className="text-3xl font-black mb-2">Campagnes Marketing</h3>
           <p className="opacity-90 max-w-xl">Créez des codes promo ou lancez des alertes sur le site pour booster les ventes.</p>
         </div>
         <div className="absolute right-0 top-0 text-9xl opacity-10 transform rotate-12">📣</div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
            <h4 className="font-black text-gray-900 mb-4">Générateur de Code Promo</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Code</label>
                <input type="text" placeholder="EX: ETE2024" className="w-full border p-3 rounded-xl font-mono uppercase" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Réduction (%)</label>
                <input type="number" placeholder="20" className="w-full border p-3 rounded-xl" />
              </div>
              <Button className="w-full py-3 bg-pink-600 hover:bg-pink-700">Créer le code</Button>
            </div>
         </div>
         
         <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 flex flex-col justify-center items-center text-center">
            <div className="text-5xl mb-4">📧</div>
            <h4 className="font-black text-gray-900 mb-2">Newsletter</h4>
            <p className="text-sm text-gray-500 mb-6">Envoyer un email à vos {orders.length > 0 ? orders.length : '0'} clients enregistrés.</p>
            <Button variant="outline" className="w-full">Rédiger un email</Button>
         </div>
       </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 min-h-screen bg-gray-50/50">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Navigation Sidebar */}
        {renderSidebar()}

        {/* Main Content Area */}
        <div className="flex-grow">
           <header className="mb-8 flex justify-between items-center">
             <div>
               <h2 className="text-3xl font-black text-gray-900 tracking-tighter capitalize">
                 {activeTab === 'dashboard' ? "Tableau de Bord" : 
                  activeTab === 'orders' ? "Gestion des Commandes" :
                  activeTab === 'products' ? "Gestion des Produits" :
                  activeTab === 'marketing' ? "Marketing" :
                  "Abonnements"}
               </h2>
               <p className="text-gray-400 text-sm">Bienvenue dans le centre de contrôle PaperPRO.</p>
             </div>
             <div className="bg-white px-4 py-2 rounded-full shadow-sm text-sm font-bold text-indigo-600 border border-indigo-50">
               {new Date().toLocaleDateString()}
             </div>
           </header>

           {activeTab === 'dashboard' && renderDashboard()}
           
           {activeTab === 'products' && renderProductsManager()}
           
           {activeTab === 'marketing' && renderMarketing()}

           {activeTab === 'orders' && (
             <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in">
                {orders.length === 0 ? (
                  <div className="p-12 text-center text-gray-400">Aucune commande.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">ID</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Client</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Total</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Statut</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {orders.map(order => (
                          <tr key={order.id} className="hover:bg-gray-50">
                            <td className="p-4 font-mono text-xs">{order.id.slice(0, 6)}</td>
                            <td className="p-4 text-sm font-bold">{order.customer.firstName} {order.customer.lastName}</td>
                            <td className="p-4 text-sm font-bold text-indigo-600">{order.total} f.</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="p-4">
                              {order.status !== 'completed' && (
                                <Button size="sm" onClick={() => onUpdateOrderStatus && onUpdateOrderStatus(order.id, 'completed')} className="text-xs py-1">Valider</Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
             </div>
           )}

           {activeTab === 'subscriptions' && (
             <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in">
                {subscriptionRequests.length === 0 ? (
                  <div className="p-12 text-center text-gray-400">Aucune demande.</div>
                ) : (
                  <table className="w-full text-left">
                     <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Date</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Plan</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Email</th>
                          <th className="p-4 text-xs font-black uppercase text-gray-500">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {subscriptionRequests.map(req => (
                          <tr key={req.id} className="hover:bg-gray-50">
                            <td className="p-4 text-sm text-gray-500">{new Date(req.date).toLocaleDateString()}</td>
                            <td className="p-4"><span className="font-black bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs">{req.plan}</span></td>
                            <td className="p-4 text-sm">{req.email}</td>
                            <td className="p-4">
                              {req.status === 'pending' && (
                                <Button size="sm" onClick={() => onApproveSubscription && onApproveSubscription(req.id)} className="bg-green-600 text-xs py-1">Approuver</Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                  </table>
                )}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
