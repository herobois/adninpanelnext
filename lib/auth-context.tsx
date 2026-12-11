"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  apiKey: string | null;
  login: (key: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const SESSION_KEY = "tiktok_auth_session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedKey = sessionStorage.getItem(SESSION_KEY);
    if (storedKey) {
      // Verify the key is still valid
      verifyKey(storedKey).then((valid) => {
        if (valid) {
          setApiKey(storedKey);
          setIsAuthenticated(true);
        } else {
          sessionStorage.removeItem(SESSION_KEY);
        }
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyKey = async (key: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_URL}/`, {
        headers: {
          "X-API-Key": key,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  };

  const login = async (key: string): Promise<boolean> => {
    // Validate key format (64 hex characters)
    if (!/^[a-f0-9]{64}$/i.test(key)) {
      return false;
    }

    // Verify key with API
    const valid = await verifyKey(key);
    if (valid) {
      setApiKey(key);
      setIsAuthenticated(true);
      sessionStorage.setItem(SESSION_KEY, key);
      return true;
    }
    return false;
  };

  const logout = () => {
    setApiKey(null);
    setIsAuthenticated(false);
    sessionStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, apiKey, login, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
