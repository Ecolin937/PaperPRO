import React from 'react';
import { User, MemberTier, Order } from '../types';
import Button from '../components/Button';
import RevealOnScroll from '../components/RevealOnScroll';

interface UserDashboardPageProps {
  user: User | null;
  userTier: MemberTier;
  orders: Order[];
  onCancelSubscription: () => void;
}

const UserDashboardPage: React.FC<UserDashboardPageProps> = ({ user, userTier, orders, onCancelSubscription }) => {
  if (!user) {
    return (
      <div className="min-h-[calc(100vh-16rem)] flex items-center justify-center text-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 max-w-md animate-scale-in">
          <div className="text-6xl mb-4">🔑</div>
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">Accès Refusé</h2>
          <p className="text-gray-500 mb-6">Veuillez vous connecter pour accéder à votre tableau de bord.</p>
          {/* Dans une vraie application, on pourrait offrir un bouton de connexion ici */}
        </div>
      </div>
    );
  }

  const getTierBadge = () => {
    if (userTier === 'VIP+') {
      return (
        <span className="bg-yellow-100 text-yellow-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 border border-yellow-200">
          <span>👑</span> VIP+
        </span>
      );
    }
    if (userTier === 'PREMIUM') {
      return (
        <span className="bg-indigo-100 text-indigo-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 border border-indigo-200">
          <span>💎</span> PREMIUM
        </span>
      );
    }
    return (
      <span className="bg-gray-100 text-gray-600 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider border border-gray-200">
        GRATUIT
      </span>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 min-h-[calc(100vh-16rem)] space-y-12">
      <RevealOnScroll>
        <div className="text-center pt-8 mb-12">
          <h2 className="text-5xl md:text-6xl font-black text-indigo-950 mb-4 tracking-tighter">
            Bonjour, {user.name || user.email.split('@')[0]} !
          </h2>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto font-light leading-relaxed">
            Bienvenue sur votre tableau de bord PaperPRO.
          </p>
          <div className="w-24 h-1.5 bg-indigo-600 mx-auto mt-6 rounded-full"></div>
        </div>
      </RevealOnScroll>

      {/* SECTION MON PROFIL */}
      <RevealOnScroll delay={100}>
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-3">
            <span>👤</span> Mon Profil
          </h3>
          <div className="space-y-3 text-gray-700">
            <p className="flex items-center gap-2 text-lg">
              <span className="font-bold">Nom:</span> {user.name}
            </p>
            <p className="flex items-center gap-2 text-lg">
              <span className="font-bold">Email:</span> {user.email}
            </p>
            <p className="flex items-center gap-2 text-lg">
              <span className="font-bold">Connecté via:</span> {user.provider.charAt(0).toUpperCase() + user.provider.slice(1)}
            </p>
          </div>
        </div>
      </RevealOnScroll>

      {/* SECTION MON ABONNEMENT */}
      <RevealOnScroll delay={200}>
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-3">
            <span>🌟</span> Mon Abonnement PaperPRO
          </h3>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <p className="text-lg font-bold text-gray-700">Statut actuel:</p>
              {getTierBadge()}
            </div>
            {(userTier === 'PREMIUM' || userTier === 'VIP+') && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCancelSubscription}
                className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                Annuler l'abonnement
              </Button>
            )}
            {userTier === 'FREE' && (
              <Button
                size="sm"
                onClick={() => alert("Rediriger vers la section abonnements de la page d'accueil")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Découvrir nos abonnements
              </Button>
            )}
          </div>
        </div>
      </RevealOnScroll>

      {/* SECTION MES COMMANDES */}
      <RevealOnScroll delay={300}>
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-3">
            <span>📦</span> Mes Commandes
          </h3>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-400 italic">
              Vous n'avez pas encore passé de commande.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="p-4 font-black text-gray-600 uppercase text-xs tracking-wider">Date</th>
                    <th className="p-4 font-black text-gray-600 uppercase text-xs tracking-wider">Commande #</th>
                    <th className="p-4 font-black text-gray-600 uppercase text-xs tracking-wider">Articles</th>
                    <th className="p-4 font-black text-gray-600 uppercase text-xs tracking-wider">Total</th>
                    <th className="p-4 font-black text-gray-600 uppercase text-xs tracking-wider">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                        {new Date(order.date).toLocaleDateString()}
                      </td>
                      <td className="p-4 font-medium text-gray-800">{order.id.slice(0, 8).toUpperCase()}</td>
                      <td className="p-4 text-sm text-gray-600">
                        <ul className="list-disc pl-4 space-y-0.5">
                          {order.items.map((item, i) => (
                            <li key={i}>
                              {item.quantity}x {item.name} <span className="text-gray-400 text-xs ml-1">({item.selectedOptions.color})</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="p-4 font-bold text-indigo-600">{order.total} f.</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'validated' ? 'bg-indigo-100 text-indigo-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </RevealOnScroll>
    </div>
  );
};

export default UserDashboardPage;