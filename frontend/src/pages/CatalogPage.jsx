import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import CakeCard from '../components/CakeCard';
import { useAuth, useCart } from '../context/AppContext';

const CATEGORIES = ['Birthday', 'Wedding', 'Cupcake', 'Pastry', 'Custom', 'Other'];

export default function CatalogPage() {
  const { isAuthenticated } = useAuth();
  const { refreshCart } = useCart();
  const [cakes, setCakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [toast, setToast] = useState('');

  const fetchCakes = async () => {
    setLoading(true); setError('');
    try {
      const params = {};
      if (name) params.name = name;
      if (category) params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      const res = await apiClient.get('/cakes', { params });
      setCakes(res.data.cakes);
    } catch { setError('Could not load cakes. Is the API Gateway running?'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCakes(); }, []);

  const handleAddToBasket = async (cake) => {
    if (!isAuthenticated) { setToast('Please log in to add cakes to your basket.'); return; }
    try {
      await apiClient.post('/basket/items', { cakeId: cake._id, name: cake.name, price: cake.price, quantity: 1 });
      await refreshCart();
      setToast(`${cake.name} added to basket!`);
      setTimeout(() => setToast(''), 2000);
    } catch (err) { setToast(err.response?.data?.message || 'Could not add to basket.'); }
  };

  return <div className="container catalog-page">
    <section className="catalog-hero"><p className="hero-label">🍰 CAKE DELIGHT</p><h1>Freshly Baked Happiness</h1><p>Find the perfect cake for birthdays, weddings, celebrations, and every sweet moment.</p></section>
    <div className="catalog-heading"><div><h2>Browse Our Cakes</h2><p>Choose something delicious for your next celebration.</p></div>{!loading && !error && <span className="cake-count">{cakes.length} {cakes.length === 1 ? 'cake' : 'cakes'}</span>}</div>
    <form className="filters" onSubmit={(e) => { e.preventDefault(); fetchCakes(); }}>
      <input type="text" placeholder="🔎 Search by name" value={name} onChange={(e) => setName(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
      <input type="number" placeholder="Min price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
      <input type="number" placeholder="Max price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
      <button type="submit">Filter</button>
    </form>
    {toast && <div className="toast">✓ {toast}</div>}
    {loading && <p className="status">Loading delicious cakes…</p>}
    {error && <p className="status error-message">{error}</p>}
    {!loading && !error && cakes.length === 0 && <p className="status">No cakes match your filters.</p>}
    <div className="cake-grid">{cakes.map((cake) => <CakeCard key={cake._id} cake={cake} onAddToBasket={handleAddToBasket} />)}</div>
  </div>;
}
