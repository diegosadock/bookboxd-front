import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { setUnauthorizedHandler } from "../services/apiClient";
import { authService } from "../services/authService";
import { tokenStore } from "../services/tokenStore";
import type { User } from "../services/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  authenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; bio?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const clearSession = () => {
    tokenStore.clear();
    setUser(null);
  };

  const refreshUser = async () => {
    const me = await authService.me();
    setUser(me);
  };

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
      navigate("/login", { replace: true });
    });

    void (async () => {
      try {
        const token = await authService.refresh();
        if (token) await refreshUser();
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    })();

    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authenticated: Boolean(user),
      async login(email, password) {
        await authService.login({ email, password });
        await refreshUser();
      },
      async register(payload) {
        await authService.register(payload);
        await refreshUser();
      },
      async logout() {
        await authService.logout();
        clearSession();
        navigate("/", { replace: true });
      },
      refreshUser,
      setUser
    }),
    [user, loading, navigate]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
