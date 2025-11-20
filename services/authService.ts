
import { User, AIProvider } from '../types';

const USERS_KEY = 'ielts_ace_users';
const CURRENT_USER_KEY = 'ielts_ace_current_user';

interface StoredUser extends Omit<User, 'apiKey'> {
  passwordHash: string;
  // Legacy field for migration
  apiKey?: string;
}

// Helper to migrate legacy user data
const migrateUser = (user: StoredUser): User => {
  const { apiKey, passwordHash, ...rest } = user;
  const safeUser: User = {
    ...rest,
    apiKeys: rest.apiKeys || {},
    selectedProvider: rest.selectedProvider || AIProvider.GEMINI
  };

  // Migrate legacy key if it exists and gemini key is missing
  if (apiKey && !safeUser.apiKeys[AIProvider.GEMINI]) {
    safeUser.apiKeys[AIProvider.GEMINI] = apiKey;
  }

  return safeUser;
};

export const authService = {
  register: (username: string, password: string): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: StoredUser[] = usersStr ? JSON.parse(usersStr) : [];

    if (users.find(u => u.username === username)) {
      throw new Error('Username already exists');
    }

    const newUser: StoredUser = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      passwordHash: password,
      apiKeys: {},
      selectedProvider: AIProvider.GEMINI
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    const safeUser = migrateUser(newUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  login: (username: string, password: string): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: StoredUser[] = usersStr ? JSON.parse(usersStr) : [];
    
    const user = users.find(u => u.username === username && u.passwordHash === password);
    
    if (!user) {
      throw new Error('Invalid username or password');
    }

    const safeUser = migrateUser(user);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  updateApiKeys: (username: string, provider: AIProvider, key: string): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: StoredUser[] = usersStr ? JSON.parse(usersStr) : [];
    
    const userIndex = users.findIndex(u => u.username === username);
    if (userIndex === -1) throw new Error('User not found');

    // Initialize if undefined
    if (!users[userIndex].apiKeys) users[userIndex].apiKeys = {};
    
    users[userIndex].apiKeys![provider] = key;
    
    // Also update legacy field to keep sync just in case, though we shouldn't use it anymore
    if (provider === AIProvider.GEMINI) {
      users[userIndex].apiKey = key;
    }

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const safeUser = migrateUser(users[userIndex]);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    
    return safeUser;
  },

  updateSelectedProvider: (username: string, provider: AIProvider): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: StoredUser[] = usersStr ? JSON.parse(usersStr) : [];
    
    const userIndex = users.findIndex(u => u.username === username);
    if (userIndex === -1) throw new Error('User not found');

    users[userIndex].selectedProvider = provider;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const safeUser = migrateUser(users[userIndex]);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));

    return safeUser;
  }
};
