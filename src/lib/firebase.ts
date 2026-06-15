import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut, User, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if firebase is configured
const isFirebaseConfigured = !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

let app;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error('Failed to initialize Firebase SDK, falling back to mock database', error);
  }
}

// ----------------------------------------------------
// LOCAL STORAGE MOCK DATABASE (Fallback Engine)
// ----------------------------------------------------

interface MockUser {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  createdAt: string;
  level: number;
  xp: number;
  streak: number;
  longestStreak: number;
  lastActiveDate: string;
  totalCO2Saved: number;
  communityRank: number;
}

const DEFAULT_USERS: MockUser[] = [
  {
    uid: 'priya_student',
    name: 'Priya Patel',
    email: 'priya@edu.in',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
    createdAt: new Date().toISOString(),
    level: 3,
    xp: 450,
    streak: 5,
    longestStreak: 8,
    lastActiveDate: new Date().toISOString(),
    totalCO2Saved: 35,
    communityRank: 3
  },
  {
    uid: 'rahul_pro',
    name: 'Rahul Sharma',
    email: 'rahul@tech.com',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
    createdAt: new Date().toISOString(),
    level: 5,
    xp: 980,
    streak: 12,
    longestStreak: 15,
    lastActiveDate: new Date().toISOString(),
    totalCO2Saved: 120,
    communityRank: 1
  },
  {
    uid: 'meera_eco',
    name: 'Meera Nair',
    email: 'meera@earth.org',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera',
    createdAt: new Date().toISOString(),
    level: 4,
    xp: 720,
    streak: 7,
    longestStreak: 10,
    lastActiveDate: new Date().toISOString(),
    totalCO2Saved: 95,
    communityRank: 2
  }
];

// Seed basic values to localStorage if they do not exist
const seedMockDatabase = () => {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem('ecopilot_users')) {
    localStorage.setItem('ecopilot_users', JSON.stringify(DEFAULT_USERS));
  }

  if (!localStorage.getItem('ecopilot_community_stats')) {
    localStorage.setItem('ecopilot_community_stats', JSON.stringify({
      totalUsers: 142,
      totalCO2SavedKg: 8520,
      totalChallengesCompleted: 341,
      lastUpdated: new Date().toISOString()
    }));
  }

  // Pre-seed some default global challenges if empty
  if (!localStorage.getItem('ecopilot_challenges')) {
    localStorage.setItem('ecopilot_challenges', JSON.stringify([
      {
        id: 'challenge_1',
        title: 'Carpool or Public Transport Commute',
        description: 'Take a bus, train, carpool, or cycle to work or college for at least 3 days.',
        category: 'transport',
        estimatedCO2SavedKg: 12,
        xpReward: 150,
        difficulty: 'Medium'
      },
      {
        id: 'challenge_2',
        title: 'Meat-free Weekdays',
        description: 'Go vegetarian or vegan for 4 consecutive days this week.',
        category: 'food',
        estimatedCO2SavedKg: 8,
        xpReward: 120,
        difficulty: 'Medium'
      },
      {
        id: 'challenge_3',
        title: 'Line-Dry Clothes',
        description: 'Skip the dryer and air-dry all your laundry loads this week.',
        category: 'energy',
        estimatedCO2SavedKg: 4,
        xpReward: 80,
        difficulty: 'Easy'
      },
      {
        id: 'challenge_4',
        title: 'Zero Online Shipping',
        description: 'Avoid making any online shopping orders for 7 days. Buy locally instead.',
        category: 'shopping',
        estimatedCO2SavedKg: 5,
        xpReward: 90,
        difficulty: 'Easy'
      },
      {
        id: 'challenge_5',
        title: 'Eco-Smart Dining Out',
        description: 'Order only locally-sourced, plant-based food when dining out this week.',
        category: 'food',
        estimatedCO2SavedKg: 6,
        xpReward: 100,
        difficulty: 'Easy'
      }
    ]));
  }
};

// Run seed
if (typeof window !== 'undefined') {
  seedMockDatabase();
}

export const mockDb = {
  // Get collection
  get: <T = any>(collectionName: string): T[] => {
    if (typeof window === 'undefined') return [];
    const val = localStorage.getItem(`ecopilot_${collectionName}`);
    return val ? (JSON.parse(val) as T[]) : [];
  },

  // Save collection
  set: <T = any>(collectionName: string, data: T[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`ecopilot_${collectionName}`, JSON.stringify(data));

    if (isFirebaseConfigured && db) {
      try {
        const { doc: fsDoc, setDoc: fsSetDoc } = require('firebase/firestore');
        fsSetDoc(fsDoc(db, 'collections', collectionName), { items: data }).catch((e: Error) => console.error('Firestore set error:', e));
      } catch (err) {
        console.error('Error loading Firestore modules for set:', err);
      }
    }
  },

  // Get single document
  getDoc: <T = any>(collectionName: string, id: string): T | null => {
    const items = mockDb.get(collectionName);
    return items.find((item: { id?: string; uid?: string }) => item.id === id || item.uid === id) || null;
  },

  // Update or insert a document
  saveDoc: <T extends Record<string, any>>(collectionName: string, id: string, docData: T) => {
    const items = mockDb.get(collectionName);
    const index = items.findIndex((item: { id?: string; uid?: string }) => item.id === id || item.uid === id);
    const newDoc = { ...(index >= 0 ? items[index] : {}), ...docData, id };
    
    if (index >= 0) {
      items[index] = newDoc;
    } else {
      items.push(newDoc);
    }
    mockDb.set(collectionName, items);

    if (isFirebaseConfigured && db) {
      try {
        const { doc: fsDoc, setDoc: fsSetDoc } = require('firebase/firestore');
        fsSetDoc(fsDoc(db, collectionName, id), newDoc).catch((e: Error) => console.error('Firestore write error:', e));
      } catch (err) {
        console.error('Error loading Firestore modules for saveDoc:', err);
      }
    }

    return newDoc;
  }
};

export const mockAuth = {
  currentUser: null as MockUser | null,
  listeners: [] as ((user: MockUser | null) => void)[],

  init() {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('ecopilot_current_user');
    if (stored) {
      this.currentUser = JSON.parse(stored);
    } else {
      // Auto-login Priya as default demo user to keep experience seamless
      const priya = mockDb.getDoc('users', 'priya_student');
      if (priya) {
        this.currentUser = priya;
        localStorage.setItem('ecopilot_current_user', JSON.stringify(priya));
      }
    }

    // Hook Firebase Auth listener
    if (isFirebaseConfigured && auth && db) {
      try {
        const { onAuthStateChanged } = require('firebase/auth');
        const { doc: fsDoc, getDoc: fsGetDoc } = require('firebase/firestore');
        onAuthStateChanged(auth, async (firebaseUser: User | null) => {
          if (firebaseUser) {
            const uid = firebaseUser.uid;
            const userDocRef = fsDoc(db, 'users', uid);
            const userSnapshot = await fsGetDoc(userDocRef);
            if (userSnapshot.exists()) {
              const finalUser = { ...userSnapshot.data(), uid } as MockUser;
              mockAuth.currentUser = finalUser;
              localStorage.setItem('ecopilot_current_user', JSON.stringify(finalUser));
              mockAuth.notify();
            }
          }
        });
      } catch (err) {
        console.error('Error setting up Firebase Auth listener:', err);
      }
    }

    this.notify();
  },

  notify() {
    this.listeners.forEach(cb => cb(this.currentUser));
  },

  onAuthStateChanged(callback: (user: MockUser | null) => void) {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  },

  signInMock(email: string, name: string) {
    let users = mockDb.get('users') as MockUser[];
    let user = users.find((u) => u.email === email);
    
    if (!user) {
      user = {
        uid: 'user_' + Math.random().toString(36).substring(2, 9),
        name: name || email.split('@')[0],
        email: email,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name || email}`,
        createdAt: new Date().toISOString(),
        level: 1,
        xp: 0,
        streak: 1,
        longestStreak: 1,
        lastActiveDate: new Date().toISOString(),
        totalCO2Saved: 0,
        communityRank: users.length + 1
      };
      mockDb.saveDoc('users', user.uid, user);
    }

    if (isFirebaseConfigured && auth && db) {
      try {
        const { signInAnonymously } = require('firebase/auth');
        const { doc: fsDoc, getDoc: fsGetDoc, setDoc: fsSetDoc } = require('firebase/firestore');
        
        signInAnonymously(auth).then(async (cred: { user: User }) => {
          const uid = cred.user.uid;
          const userDocRef = fsDoc(db, 'users', uid);
          const userSnapshot = await fsGetDoc(userDocRef);
          
          let finalUser = user;
          if (userSnapshot.exists()) {
            finalUser = { ...userSnapshot.data(), uid } as MockUser;
          } else {
            finalUser = { ...user, uid };
            await fsSetDoc(userDocRef, finalUser);
          }

          mockDb.saveDoc('users', finalUser.uid, finalUser);
          mockAuth.currentUser = finalUser;
          localStorage.setItem('ecopilot_current_user', JSON.stringify(finalUser));
          mockAuth.notify();

          // Sync assessments
          const assessDocRef = fsDoc(db, 'assessments', `assess_${finalUser.uid}`);
          const assessSnapshot = await fsGetDoc(assessDocRef);
          if (assessSnapshot.exists()) {
            mockDb.saveDoc('assessments', `assess_${finalUser.uid}`, assessSnapshot.data());
          }

          // Sync challenges
          const challDocRef = fsDoc(db, 'collections', `challenges_${finalUser.uid}`);
          const challSnapshot = await fsGetDoc(challDocRef);
          if (challSnapshot.exists()) {
            mockDb.set(`challenges_${finalUser.uid}`, challSnapshot.data().items || []);
          }

          // Sync chats
          const chatDocRef = fsDoc(db, 'collections', `chat_${finalUser.uid}`);
          const chatSnapshot = await fsGetDoc(chatDocRef);
          if (chatSnapshot.exists()) {
            mockDb.set(`chat_${finalUser.uid}`, chatSnapshot.data().items || []);
          }

          mockAuth.notify();
        }).catch((e: Error) => console.error('Firebase Auth/Sync Error:', e));
      } catch (err) {
        console.error('Error importing Firebase Auth modules:', err);
      }
    }

    this.currentUser = user;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ecopilot_current_user', JSON.stringify(user));
    }
    this.notify();
    return user;
  },

  signOut() {
    this.currentUser = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ecopilot_current_user');
    }

    if (isFirebaseConfigured && auth) {
      try {
        const { signOut: fbSignOut } = require('firebase/auth');
        fbSignOut(auth).catch((e: Error) => console.error('Firebase signout error:', e));
      } catch (err) {
        console.error('Error importing Firebase Auth signout module:', err);
      }
    }

    this.notify();
  }
};

// Initialize auth
if (typeof window !== 'undefined') {
  mockAuth.init();
}

export { auth, db, isFirebaseConfigured };
export default app;
