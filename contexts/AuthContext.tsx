
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AIProvider } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => void;
  register: (username: string, password: string) => void;
  logout: () => void;
  updateApiKey: (provider: AIProvider, apiKey: string) => void;
  updateSelectedProvider: (provider: AIProvider) => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const login = (u: string, p: string) => {
    try {
      const loggedInUser = authService.login(u, p);
      setUser(loggedInUser);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const register = (u: string, p: string) => {
    try {
      const newUser = authService.register(u, p);
      setUser(newUser);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateApiKey = (provider: AIProvider, key: string) => {
    if (user) {
      try {
        const updatedUser = authService.updateApiKeys(user.username, provider, key);
        setUser(updatedUser);
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const updateSelectedProvider = (provider: AIProvider) => {
    if (user) {
      try {
        const updatedUser = authService.updateSelectedProvider(user.username, provider);
        setUser(updatedUser);
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      updateApiKey, 
      updateSelectedProvider,
      error, 
      clearError 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
