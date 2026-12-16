import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, token } from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!token.get());

  const clear = useCallback(() => {
    token.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    if (token.get()) api.get('/auth/me').then(setUser).catch(clear).finally(() => setReady(true));
    window.addEventListener('session-expired', clear);
    return () => window.removeEventListener('session-expired', clear);
  }, [clear]);

  const login = async (email, password, portal) => {
    const result = await api.post('/auth/login', { email, password, portal });
    token.set(result.token);
    setUser(result.user);
  };

  const logout = async () => {
    await api.post('/auth/logout').catch(() => undefined);
    clear();
  };

  return <AuthContext.Provider value={{ user, ready, login, logout }}>{children}</AuthContext.Provider>;
}
