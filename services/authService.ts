import { User, MemberTier } from '../types';
import { auth, db, isFirebaseConfigured } from '../firebaseConfig';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc 
} from 'firebase/firestore';

// --- MODE LOCAL (FALLBACK) ---
// Utilisé si les clés Firebase ne sont pas présentes
const LOCAL_DB_KEY = 'paperpro_users_db';
const LOCAL_SESSION_KEY = 'paperpro_current_session_uid';

const getLocalDb = (): Record<string, User> => {
  const dbStr = localStorage.getItem(LOCAL_DB_KEY);
  let db = dbStr ? JSON.parse(dbStr) : {};
  
  // AUTO-CREATION D'UN COMPTE ADMIN/DEMO SI VIDE
  // Cela permet de se connecter immédiatement sans s'inscrire
  if (Object.keys(db).length === 0) {
    const demoId = 'user_demo_admin';
    db[demoId] = {
      id: demoId,
      email: 'admin@paperpro.com',
      name: 'Admin PaperPRO',
      phone: '0600000000',
      tier: 'PREMIUM',
      orders: [],
      subscriptionRequests: [],
      provider: 'email',
      minecraftTrialUsed: false,
      _password: 'paperpro' // Mot de passe stocké localement
    };
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    console.log("Compte Démo créé : admin@paperpro.com / paperpro");
  }
  
  return db;
};

const saveLocalDb = (db: Record<string, User>) => {
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
};

// --- SERVICE HYBRIDE ---

export const authService = {
  // Inscription
  register: async (email: string, password: string, name: string, phone: string): Promise<User> => {
    // 1. MODE FIREBASE RÉEL
    if (isFirebaseConfigured && auth && db) {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        const newUser: User = {
          id: firebaseUser.uid,
          email,
          name,
          phone,
          tier: 'FREE',
          orders: [],
          subscriptionRequests: [],
          provider: 'email',
          minecraftTrialUsed: false
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
        return newUser;
      } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') throw new Error("Cet email est déjà utilisé.");
        throw new Error(error.message || "Erreur lors de la création du compte.");
      }
    } 
    
    // 2. MODE LOCAL (Simule Firebase parfaitement)
    else {
      // Simulation d'un délai réseau
      await new Promise(r => setTimeout(r, 800));
      
      const db = getLocalDb();
      // Vérifier si email existe
      const existingUser = Object.values(db).find(u => u.email === email);
      if (existingUser) throw new Error("Cet email est déjà utilisé (Mode Local).");

      const uid = 'local_' + Math.random().toString(36).substr(2, 9);
      const newUser: User = {
        id: uid,
        email,
        name,
        phone,
        tier: 'FREE',
        orders: [],
        subscriptionRequests: [],
        provider: 'email',
        minecraftTrialUsed: false
      };

      // Sauvegarde "Mot de passe" (Simulé - stockage non sécurisé en local mais ok pour démo)
      // Note: Dans le type User, j'ai retiré le password, on va le stocker à part dans le mock DB
      const userEntry = { ...newUser, _password: password }; 
      db[uid] = userEntry;
      saveLocalDb(db);
      
      localStorage.setItem(LOCAL_SESSION_KEY, uid);
      return newUser;
    }
  },

  // Connexion
  login: async (email: string, password: string): Promise<User> => {
    // 1. MODE FIREBASE RÉEL
    if (isFirebaseConfigured && auth) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Récupérer les données Firestore
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
           return { ...userDoc.data(), id: userCredential.user.uid } as User;
        } else {
           // Fallback rare
           return {
             id: userCredential.user.uid,
             email: email,
             name: 'Utilisateur',
             tier: 'FREE',
             orders: [],
             subscriptionRequests: [],
             provider: 'email'
           };
        }
      } catch (error: any) {
        throw new Error("Email ou mot de passe incorrect.");
      }
    } 
    
    // 2. MODE LOCAL
    else {
      await new Promise(r => setTimeout(r, 600));
      const db = getLocalDb();
      const userEntry: any = Object.values(db).find((u: any) => u.email === email);
      
      if (!userEntry || userEntry._password !== password) {
        throw new Error("Email ou mot de passe incorrect (Mode Local). Avez-vous créé un compte via l'onglet 'S'inscrire' ?");
      }
      
      localStorage.setItem(LOCAL_SESSION_KEY, userEntry.id);
      return userEntry as User;
    }
  },

  // Écouter les changements d'état
  subscribeToAuthChanges: (callback: (user: User | null) => void) => {
    // 1. MODE FIREBASE
    if (isFirebaseConfigured && auth) {
      return onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          try {
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
              callback({ ...userDoc.data(), id: firebaseUser.uid } as User);
            } else {
              callback(null);
            }
          } catch (e) {
            console.error(e);
            callback(null);
          }
        } else {
          callback(null);
        }
      });
    } 
    
    // 2. MODE LOCAL
    else {
      // Vérifier immédiatement si session active
      const uid = localStorage.getItem(LOCAL_SESSION_KEY);
      if (uid) {
        const db = getLocalDb();
        if (db[uid]) {
          callback(db[uid]);
        } else {
          localStorage.removeItem(LOCAL_SESSION_KEY);
          callback(null);
        }
      } else {
        callback(null);
      }
      
      // Retourner une fonction de nettoyage vide car pas de listener réel en local
      return () => {};
    }
  },

  // Déconnexion
  logout: async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
      // Force reload pour mettre à jour l'UI en mode local simple
      window.location.reload(); 
    }
  },

  // Mise à jour des données
  updateUser: async (user: User) => {
    if (isFirebaseConfigured && db && user.id) {
      const userRef = doc(db, 'users', user.id);
      await updateDoc(userRef, {
        tier: user.tier,
        orders: user.orders,
        subscriptionRequests: user.subscriptionRequests,
        minecraftTrialUsed: user.minecraftTrialUsed
      });
    } else {
      // Mode Local
      const localDb = getLocalDb();
      if (localDb[user.id]) {
        // On préserve le mot de passe caché
        const pwd = (localDb[user.id] as any)._password;
        localDb[user.id] = { ...user, _password: pwd } as any;
        saveLocalDb(localDb);
      }
    }
  },

  // Mise à jour spécifique du statut Minecraft
  setMinecraftTrialUsed: async (userId: string) => {
    if (isFirebaseConfigured && db) {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { minecraftTrialUsed: true });
    } else {
      const localDb = getLocalDb();
      if (localDb[userId]) {
        localDb[userId].minecraftTrialUsed = true;
        saveLocalDb(localDb);
      }
    }
  }
};