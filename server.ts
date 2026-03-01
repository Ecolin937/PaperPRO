import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import path from "path";

// Types simplifiés pour le serveur
interface Order {
  id: string;
  date: string;
  customer: any;
  items: any[];
  total: number;
  status: 'pending' | 'completed';
}

interface Product {
  id: string;
  name: string;
  price: number;
  [key: string]: any;
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json());

  // État avec persistance simple par fichier
  const fs = await import("fs/promises");
  const DATA_FILE = path.join(process.cwd(), "data.json");

  let orders: Order[] = [];
  let products: Product[] = [];

  // Charger les données au démarrage
  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(data);
    orders = parsed.orders || [];
    products = parsed.products || [];
    console.log("📂 Données chargées depuis data.json");
  } catch (e) {
    console.log("🆕 Nouveau fichier de données sera créé.");
  }

  const saveToDisk = async () => {
    try {
      await fs.writeFile(DATA_FILE, JSON.stringify({ orders, products }, null, 2));
    } catch (e) {
      console.error("Erreur sauvegarde disque:", e);
    }
  };

  // Helper pour diffuser aux clients
  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // --- API ROUTES ---

  // Commandes
  app.get("/api/orders", (req, res) => {
    res.json(orders);
  });

  app.post("/api/orders", (req, res) => {
    const newOrder = req.body;
    orders.unshift(newOrder); // Ajouter au début
    broadcast({ type: 'NEW_ORDER', order: newOrder, allOrders: orders });
    saveToDisk();
    res.status(201).json(newOrder);
  });

  app.patch("/api/orders/:id", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    orders = orders.map(o => o.id === id ? { ...o, status } : o);
    broadcast({ type: 'ORDER_UPDATED', allOrders: orders });
    saveToDisk();
    res.json({ success: true });
  });

  // Produits
  app.get("/api/products", (req, res) => {
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const updatedProduct = req.body;
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index > -1) {
      products[index] = updatedProduct;
    } else {
      products.push(updatedProduct);
    }
    broadcast({ type: 'PRODUCT_UPDATED', allProducts: products });
    saveToDisk();
    res.json(updatedProduct);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Serveur PaperPRO prêt sur http://localhost:${PORT}`);
  });
}

startServer();
