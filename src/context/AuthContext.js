import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth";

const TOKEN_KEY = "hms_token";
const ROLE_KEY = "hms_role";

function safeRead(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeWrite(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function safeRemove(key) {
  try { localStorage.removeItem(key); } catch {}
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    setToken(safeRead(TOKEN_KEY));
    setRole(safeRead(ROLE_KEY));
    setReady(true);
  }, []);

  const setAuth = useCallback((nextToken, nextRole) => {
    setToken(nextToken);
    setRole(nextRole);
    safeWrite(TOKEN_KEY, nextToken);
    safeWrite(ROLE_KEY, nextRole);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setRole(null);
    safeRemove(TOKEN_KEY);
    safeRemove(ROLE_KEY);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password });
    setAuth(data.token, data.role);
    return data;
  }, [setAuth]);

  const register = useCallback(async ({ name, email, password, role: userRole }) => {
    const data = await authApi.register({ name, email, password, role: userRole });
    setAuth(data.token, data.role);
    return data;
  }, [setAuth]);

  const bootstrapAdmin = useCallback(async ({ name, email, password }) => {
    const data = await authApi.bootstrapAdmin({ name, email, password });
    setAuth(data.token, data.role);
    return data;
  }, [setAuth]);

  const value = useMemo(() => ({
    ready,
    token,
    role,
    isAuthed: Boolean(token),
    login,
    register,
    bootstrapAdmin,
    logout,
  }), [ready, token, role, login, register, bootstrapAdmin, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
