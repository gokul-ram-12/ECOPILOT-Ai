// Set up mocks before importing firebase
const mockLocalStorage: Record<string, string> = {};

global.window = {} as any;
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
} as any;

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
}));
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
}));

import { mockDb, mockAuth } from '../lib/firebase';

describe('Firebase Storage and Auth Mock', () => {
  beforeEach(() => {
    localStorage.clear();
    mockAuth.currentUser = null;
    mockAuth.listeners = [];
  });

  test('mockDb.set and mockDb.get', () => {
    const data = [{ id: '1', val: 'test' }];
    mockDb.set('test_collection', data);
    expect(localStorage.setItem).toHaveBeenCalledWith('ecopilot_test_collection', JSON.stringify(data));

    const retrieved = mockDb.get('test_collection');
    expect(retrieved).toEqual(data);
  });

  test('mockDb.getDoc and mockDb.saveDoc', () => {
    const doc = { name: 'Item 1' };
    const saved = mockDb.saveDoc('items', 'item_id_123', doc);
    expect(saved.id).toBe('item_id_123');
    expect(saved.name).toBe('Item 1');

    const retrieved = mockDb.getDoc('items', 'item_id_123');
    expect(retrieved).toEqual(saved);

    // Update doc
    const updated = mockDb.saveDoc('items', 'item_id_123', { name: 'Item Updated', extra: true });
    expect(updated.name).toBe('Item Updated');
    expect(updated.extra).toBe(true);

    const retrievedUpdated = mockDb.getDoc('items', 'item_id_123');
    expect(retrievedUpdated.name).toBe('Item Updated');
  });

  test('mockAuth.signInMock and notify/listeners', () => {
    const listener = jest.fn();
    const unsubscribe = mockAuth.onAuthStateChanged(listener);

    // Initial state check (should call listener immediately with currentUser, which is null)
    expect(listener).toHaveBeenCalledWith(null);

    // Sign in mock
    const user = mockAuth.signInMock('test@example.com', 'Test User');
    expect(user.email).toBe('test@example.com');
    expect(user.name).toBe('Test User');
    expect(mockAuth.currentUser).toEqual(user);
    expect(listener).toHaveBeenCalledWith(user);

    // Sign out mock
    mockAuth.signOut();
    expect(mockAuth.currentUser).toBeNull();
    expect(listener).toHaveBeenCalledWith(null);

    // Clean up listener
    unsubscribe();
  });
});
