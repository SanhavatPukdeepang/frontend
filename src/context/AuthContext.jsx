import { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      setAuthLoading(true);
      try {
        const response = await api.get("/users/auth/me", { credentials: "include" });
        setUser(response.data);
      } catch (err) {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async ({ email, password }) => {
    setAuthError(null);
    try {
      const response = await api.post("/users/login", { email, password }, { credentials: "include" });
      setUser(response.user);
      return true;
    } catch (err) {
      setAuthError(err.message || "Login failed");
      setUser(null);
      return false;
    }
  };

  const register = async ({ username, email, password }) => {
    setAuthError(null);
    try {
      await api.post("/users", { username, email, password });
      return await login({ email, password });
    } catch (err) {
      setAuthError(err.message || "Registration failed");
      return false;
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      await api.post("/users/auth/logout", {}, { credentials: "include" });
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, authLoading, authError, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
