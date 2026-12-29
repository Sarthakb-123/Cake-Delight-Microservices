import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import apiClient from '../api/client';

const TOKEN_KEY = 'cakeDelightToken';
const USER_KEY = 'cakeDelightUser';

const AuthContext = createContext(null);
const CartContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    apiClient.get('/users/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, loading, login, logout, isAuthenticated: Boolean(token && user) }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [basket, setBasket] = useState({ items: [], total: 0 });

  const refreshCart = async () => {
    if (!isAuthenticated) { setBasket({ items: [], total: 0 }); return; }
    try {
      const res = await apiClient.get('/basket');
      setBasket(res.data);
    } catch {
      setBasket({ items: [], total: 0 });
    }
  };

  useEffect(() => { refreshCart(); }, [isAuthenticated]);

  const value = useMemo(() => ({
    basket,
    itemCount: (basket.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    total: Number(basket.total || (basket.items || []).reduce((sum, item) => sum + item.price * item.quantity, 0)),
    refreshCart,
  }), [basket, isAuthenticated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
export function useCart() { return useContext(CartContext); }
