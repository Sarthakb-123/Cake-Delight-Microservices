import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AppContext';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (isAuthenticated) navigate('/'); }, [isAuthenticated, navigate]);
  if (isAuthenticated) return null;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const res = await apiClient.post('/users/login', { email, password });
      login(res.data);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally { setBusy(false); }
  };

  return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
    <p className="hero-label">🍰 CAKE DELIGHT</p><h1>Welcome back</h1><p>Log in to manage your basket and orders.</p>
    {error && <div className="basket-error">{error}</div>}
    <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
    <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
    <button disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
    <p className="auth-footer">New here? <Link to="/register">Create an account</Link></p>
  </form></div>;
}
