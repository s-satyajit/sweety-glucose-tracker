import { useEffect, useState, type ReactNode } from "react";

import type { LoginPayload, RegisterPayload } from "../types/auth";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../services/auth.service";

import { AuthContext } from "./auth-context";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<Awaited<
    ReturnType<typeof getCurrentUser>
  > | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    getCurrentUser()
      .then((currentUser) => {
        if (isActive) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (isActive) {
          setUser(null);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const login = async (payload: LoginPayload) => {
    const authenticatedUser = await loginUser(payload);
    setUser(authenticatedUser);
  };

  const register = async (payload: RegisterPayload) => {
    const registeredUser = await registerUser(payload);
    setUser(registeredUser);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}