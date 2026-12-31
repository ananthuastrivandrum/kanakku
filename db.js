/* IndexedDB persistence for Kanakku. No network service is used. */
(function () {
  'use strict';

  const DB_NAME = 'kanakku-expense-db';
  const DB_VERSION = 1;
  const STORE_NAME = 'app';
  const STATE_KEY = 'primary-state';

  const DEFAULT_ACCOUNTS = [
    { id: 'bank-federal', name: 'Federal Bank', issuer: 'Federal Bank', type: 'bank', active: true },
    { id: 'bank-sbi', name: 'SBI', issuer: 'State Bank of India', type: 'bank', active: true },
    { id: 'bank-canara', name: 'Canara Bank', issuer: 'Canara Bank', type: 'bank', active: true },
    { id: 'card-federal', name: 'Federal Bank', issuer: 'Federal Bank', type: 'credit', active: true, billingStartDay: 1, billGenDay: 1, dueDay: 20 },
    { id: 'card-icici-amazon', name: 'ICICI Amazon', issuer: 'ICICI Bank', type: 'credit', active: true, billingStartDay: 1, billGenDay: 1, dueDay: 20 },
    { id: 'card-icici-coral', name: 'ICICI Coral', issuer: 'ICICI Bank', type: 'credit', active: true, billingStartDay: 1, billGenDay: 1, dueDay: 20 },
    { id: 'card-axis-flip', name: 'Axis Flip', issuer: 'Axis Bank', type: 'credit', active: true, billingStartDay: 1, billGenDay: 1, dueDay: 20 },
    { id: 'card-dbs', name: 'DBS', issuer: 'DBS Bank', type: 'credit', active: true, billingStartDay: 1, billGenDay: 1, dueDay: 20 },
    { id: 'card-canara', name: 'Canara', issuer: 'Canara Bank', type: 'credit', active: true, billingStartDay: 1, billGenDay: 1, dueDay: 20 }
  ];

  const DEFAULT_CATEGORIES = [
    { id: 'cat-food', name: 'Food & Dining', type: 'expense', active: true },
    { id: 'cat-groceries', name: 'Groceries', type: 'expense', active: true },
    { id: 'cat-shopping', name: 'Shopping', type: 'expense', active: true },
    { id: 'cat-fuel', name: 'Fuel', type: 'expense', active: true },
    { id: 'cat-travel', name: 'Travel', type: 'expense', active: true },
    { id: 'cat-bills', name: 'Bills & Utilities', type: 'expense', active: true },
    { id: 'cat-home', name: 'Home', type: 'expense', active: true },
    { id: 'cat-health', name: 'Medical & Health', type: 'expense', active: true },
    { id: 'cat-personal', name: 'Personal', type: 'expense', active: true },
    { id: 'cat-entertainment', name: 'Entertainment', type: 'expense', active: true },
    { id: 'cat-education', name: 'Education', type: 'expense', active: true },
    { id: 'cat-other-expense', name: 'Other Expense', type: 'expense', active: true },
    { id: 'cat-salary', name: 'Salary', type: 'income', active: true },
    { id: 'cat-business-income', name: 'Business Income', type: 'income', active: true },
    { id: 'cat-interest', name: 'Interest', type: 'income', active: true },
    { id: 'cat-other-income', name: 'Other Income', type: 'income', active: true }
  ];

  function structuredCloneSafe(value) {
    if (typeof structuredClone === 'function') return structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  }

  function createDefaultState() {
    return {
      schemaVersion: 1,
      transactions: [],
      accounts: structuredCloneSafe(DEFAULT_ACCOUNTS),
      categories: structuredCloneSafe(DEFAULT_CATEGORIES),
      settings: {
        currency: 'INR',
        theme: 'system',
        backupReminderDays: 7,
        lastJsonExportAt: null,
        lastExcelExportAt: null,
        createdAt: new Date().toISOString()
      }
    };
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB is not available in this browser.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Unable to open local database.'));
      request.onblocked = () => reject(new Error('Database update is blocked by another open tab. Close other tabs and retry.'));
    });
  }

  function migrateState(raw) {
    const defaults = createDefaultState();
    const state = raw && typeof raw === 'object' ? raw : defaults;
    state.schemaVersion = 1;
    state.transactions = Array.isArray(state.transactions) ? state.transactions : [];
    state.accounts = Array.isArray(state.accounts) && state.accounts.length ? state.accounts : defaults.accounts;
    state.accounts = state.accounts.map((a) => (a && a.type === 'credit'
      ? { billingStartDay: 1, billGenDay: 1, dueDay: 20, ...a }
      : a));
    state.categories = Array.isArray(state.categories) && state.categories.length ? state.categories : defaults.categories;
    state.settings = { ...defaults.settings, ...(state.settings || {}) };
    return state;
  }

  async function loadState() {
    const db = await openDatabase();
    try {
      const saved = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const request = tx.objectStore(STORE_NAME).get(STATE_KEY);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
      if (!saved) {
        const initial = createDefaultState();
        await saveState(initial);
        return initial;
      }
      return migrateState(saved);
    } finally {
      db.close();
    }
  }

  async function saveState(state) {
    const db = await openDatabase();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(state, STATE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Unable to save your data.'));
        tx.onabort = () => reject(tx.error || new Error('Saving was cancelled.'));
      });
    } finally {
      db.close();
    }
  }

  async function clearAndReplaceState(state) {
    const db = await openDatabase();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(migrateState(state), STATE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Unable to restore backup.'));
        tx.onabort = () => reject(tx.error || new Error('Restore was cancelled.'));
      });
    } finally {
      db.close();
    }
  }

  window.ExpenseDB = {
    loadState,
    saveState,
    clearAndReplaceState,
    createDefaultState,
    defaultAccounts: structuredCloneSafe(DEFAULT_ACCOUNTS),
    defaultCategories: structuredCloneSafe(DEFAULT_CATEGORIES)
  };
})();
