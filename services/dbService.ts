
import { Order, Product } from '../types';
import { INITIAL_PRODUCTS } from '../constants';

// --- SERVICE DE SYNCHRONISATION VIA SERVEUR LOCAL (SANS CONFIGURATION) ---

let socket: WebSocket | null = null;
let orderCallbacks: ((orders: Order[]) => void)[] = [];
let productCallbacks: ((products: Product[]) => void)[] = [];

const connectWebSocket = () => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}`;
  
  socket = new WebSocket(wsUrl);

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    if (data.type === 'NEW_ORDER' || data.type === 'ORDER_UPDATED') {
      orderCallbacks.forEach(cb => cb(data.allOrders));
    }
    
    if (data.type === 'PRODUCT_UPDATED') {
      const merged = INITIAL_PRODUCTS.map(p => {
        const override = data.allProducts.find((o: any) => o.id === p.id);
        return override ? override : p;
      });
      productCallbacks.forEach(cb => cb(merged));
    }
  };

  socket.onclose = () => {
    setTimeout(connectWebSocket, 3000); // Reconnexion automatique
  };
};

// Initialiser la connexion
if (typeof window !== 'undefined') {
  connectWebSocket();
}

export const dbService = {
  // 1. GESTION DES COMMANDES
  
  saveOrder: async (order: Order) => {
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
    } catch (e) {
      console.error("Erreur Save Order:", e);
    }
  },

  subscribeToAllOrders: (callback: (orders: Order[]) => void) => {
    orderCallbacks.push(callback);
    
    // Charger l'état initial
    fetch('/api/orders')
      .then(res => res.json())
      .then(data => callback(data))
      .catch(err => console.error("Erreur Fetch Orders:", err));

    return () => {
      orderCallbacks = orderCallbacks.filter(cb => cb !== callback);
    };
  },

  updateOrderStatus: async (orderId: string, status: Order['status']) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      console.error("Erreur Update Status:", e);
    }
  },

  // 2. GESTION DU CATALOGUE PRODUITS

  updateGlobalProduct: async (product: Product) => {
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
    } catch (e) {
      console.error("Erreur Update Product:", e);
    }
  },

  subscribeToProducts: (callback: (products: Product[]) => void) => {
    productCallbacks.push(callback);
    
    // Charger l'état initial
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          // Fusionner avec INITIAL_PRODUCTS pour s'assurer que tout y est
          const merged = INITIAL_PRODUCTS.map(p => {
            const override = data.find((o: any) => o.id === p.id);
            return override ? override : p;
          });
          callback(merged);
        } else {
          callback(INITIAL_PRODUCTS);
        }
      })
      .catch(err => {
        console.error("Erreur Fetch Products:", err);
        callback(INITIAL_PRODUCTS);
      });

    return () => {
      productCallbacks = productCallbacks.filter(cb => cb !== callback);
    };
  }
};
