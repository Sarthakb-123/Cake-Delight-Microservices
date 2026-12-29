import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AppContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const res = await apiClient.post('/users/register', form);
      login(res.data); navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setBusy(false); }
  };
  return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
    <p className="hero-label">🍰 CAKE DELIGHT</p><h1>Create account</h1><p>Your account keeps your basket and orders secure.</p>
    {error && <div className="basket-error">{error}</div>}
    <label>Username<input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></label>
    <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
    <label>Password<input type="password" minLength="6" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
    <button disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
    <p className="auth-footer">Already registered? <Link to="/login">Login</Link></p>
  </form></div>;
}
