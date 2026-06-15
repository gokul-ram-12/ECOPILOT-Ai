// Set up mocks before importing firebase
const mockLocalStorage: Record<string, string> = {};

global.window = {} as Window & typeof globalThis;
global.localStorage = {
  getItem: jest.fn((key: string) => mockLocalStorage[key] || null),
  setItem: jest.fn((key: string, value: string) => {
    mockLocalStorage[key] = value;
  }),
  removeItem: jest.fn((key: string) => {
    delete mockLocalStorage[key];
  }),
  clear: jest.fn(() => {
    for (const key in mockLocalStorage) {
      delete mockLocalStorage[key];
    }
  }),
  length: 0,
  key: jest.fn(),
} as unknown as Storage;

// Mock firebase modules to prevent actual network/init calls
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
  GoogleAuthProvider: jest.fn(),
  signInWithPopup: jest.fn(),
  signOut: jest.fn(),
  onAuthStateChanged: jest.fn(),
  signInAnonymously: jest.fn(),
}));
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
  setDoc: jest.fn(),
}));

import { mockDb, mockAuth, MockUser } from '../lib/firebase';

describe('Firebase Storage and Auth Mock', () => {
  beforeEach(() => {
    localStorage.clear();
    mockAuth.currentUser = null;
    mockAuth.listeners = [];
  });

  describe('mockDb.set and mockDb.get', () => {
    test('stores and retrieves a collection', () => {
      const data = [{ id: '1', val: 'test' }];
      mockDb.set('test_collection', data);
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'ecopilot_test_collection',
        JSON.stringify(data)
      );

      const retrieved = mockDb.get('test_collection');
      expect(retrieved).toEqual(data);
    });

    test('returns empty array for unknown collection', () => {
      const result = mockDb.get('nonexistent_collection');
      expect(result).toEqual([]);
    });
  });

  describe('mockDb.getDoc and mockDb.saveDoc', () => {
    test('saves and retrieves a document by id', () => {
      const docData = { name: 'Item 1' };
      const saved = mockDb.saveDoc('items', 'item_id_123', docData);
      expect(saved.id).toBe('item_id_123');
      expect(saved.name).toBe('Item 1');

      const retrieved = mockDb.getDoc('items', 'item_id_123');
      expect(retrieved).toEqual(saved);
    });

    test('updates an existing document (upsert)', () => {
      mockDb.saveDoc('items', 'item_id_123', { name: 'Item 1' });
      const updated = mockDb.saveDoc('items', 'item_id_123', { name: 'Item Updated', extra: true });
      expect(updated.name).toBe('Item Updated');
      expect(updated.extra).toBe(true);

      const retrievedUpdated = mockDb.getDoc('items', 'item_id_123');
      expect((retrievedUpdated as typeof updated).name).toBe('Item Updated');
    });

    test('returns null for non-existent document', () => {
      const result = mockDb.getDoc('items', 'nonexistent_id');
      expect(result).toBeNull();
    });
  });

  describe('mockAuth sign-in, listeners, and sign-out', () => {
    test('onAuthStateChanged fires immediately with current user state', () => {
      const listener = jest.fn();
      const unsubscribe = mockAuth.onAuthStateChanged(listener);

      // Initial state check (should call listener immediately with null)
      expect(listener).toHaveBeenCalledWith(null);

      unsubscribe();
    });

    test('signInMock creates a user and notifies listeners', () => {
      const listener = jest.fn();
      const unsubscribe = mockAuth.onAuthStateChanged(listener);

      const user = mockAuth.signInMock('test@example.com', 'Test User');
      expect(user.email).toBe('test@example.com');
      expect(user.name).toBe('Test User');
      expect(user.level).toBe(1);
      expect(user.xp).toBe(0);
      expect(mockAuth.currentUser).toEqual(user);
      expect(listener).toHaveBeenCalledWith(user);

      unsubscribe();
    });

    test('signInMock returns existing user if email already exists', () => {
      const first = mockAuth.signInMock('existing@example.com', 'Existing User');
      const second = mockAuth.signInMock('existing@example.com', 'Different Name');
      // Should return the same user (same uid)
      expect(first.uid).toBe(second.uid);
    });

    test('signOut clears user and notifies listeners', () => {
      const listener = jest.fn();
      const unsubscribe = mockAuth.onAuthStateChanged(listener);

      mockAuth.signInMock('test@example.com', 'Test User');
      mockAuth.signOut();
      expect(mockAuth.currentUser).toBeNull();
      expect(listener).toHaveBeenCalledWith(null);

      unsubscribe();
    });

    test('unsubscribe removes listener', () => {
      const listener = jest.fn();
      const unsubscribe = mockAuth.onAuthStateChanged(listener);
      listener.mockClear();

      unsubscribe();
      mockAuth.signInMock('another@example.com', 'Another User');
      // listener should NOT have been called after unsubscribing
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('MockUser type structure', () => {
    test('signInMock returns an object with all required MockUser fields', () => {
      const user: MockUser = mockAuth.signInMock('full@example.com', 'Full User');
      expect(user).toHaveProperty('uid');
      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('photoURL');
      expect(user).toHaveProperty('createdAt');
      expect(user).toHaveProperty('level');
      expect(user).toHaveProperty('xp');
      expect(user).toHaveProperty('streak');
      expect(user).toHaveProperty('longestStreak');
      expect(user).toHaveProperty('lastActiveDate');
      expect(user).toHaveProperty('totalCO2Saved');
      expect(user).toHaveProperty('communityRank');
    });
  });
});
