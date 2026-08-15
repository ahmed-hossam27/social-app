import { createContext, useContext, useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import * as authService from "../api/authService";
import { clearFeedCache } from "../utils/feedCache";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("pulse_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("pulse_token"));
  const [initializing, setInitializing] = useState(true);

  const persist = (nextToken, nextUser) => {
    if (nextToken) localStorage.setItem("pulse_token", nextToken);
    if (nextUser) localStorage.setItem("pulse_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = async ({ identifier, password }) => {
    const payload = await authService.signin({ identifier, password });
    const nextToken = authService.extractToken(payload);
    const nextUser = authService.extractUser(payload);
    persist(nextToken, nextUser);
    return nextUser;
  };

  const register = async (form) => {
    const payload = await authService.signup(form);
    const nextToken = authService.extractToken(payload);
    const nextUser = authService.extractUser(payload);
    if (nextToken) persist(nextToken, nextUser);
    return payload;
  };

  const logout = () => {
    localStorage.removeItem("pulse_token");
    localStorage.removeItem("pulse_user");
    clearFeedCache();
    setToken(null);
    setUser(null);
  };

  // If any request comes back 401 (expired/invalid token), sync React
  // state immediately instead of leaving the UI stuck in a "logged in"
  // state that silently fails every request.
  useEffect(() => {
    const handleUnauthorized = () => {
      clearFeedCache();
      setToken(null);
      setUser(null);
      toast.error("جلستك انتهت، سجل دخول تاني");
    };
    window.addEventListener("pulse:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("pulse:unauthorized", handleUnauthorized);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem("pulse_token")) return null;
    try {
      const payload = await authService.getProfile();
      const nextUser = authService.extractUser(payload) || payload?.data;
      if (nextUser) {
        localStorage.setItem("pulse_user", JSON.stringify(nextUser));
        setUser(nextUser);
      }
      return nextUser;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    refreshProfile().finally(() => setInitializing(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    initializing,
    login,
    register,
    logout,
    refreshProfile,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
