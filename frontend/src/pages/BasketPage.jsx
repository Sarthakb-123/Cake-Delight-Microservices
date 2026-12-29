import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useCart } from '../context/AppContext';

export default function BasketPage() {
  const [basket, setBasket] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const navigate = useNavigate();
  const { refreshCart } = useCart();

  const fetchBasket = async () => {
    setLoading(true); setError('');
    try { const res = await apiClient.get('/basket'); setBasket(res.data); }
    catch (err) { setError(err.response?.data?.message || 'Could not load basket.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchBasket(); }, []);

  const updateQuantity = async (cakeId, quantity) => {
    if (quantity < 1) return;
    try { await apiClient.put(`/basket/items/${cakeId}`, { quantity }); await fetchBasket(); await refreshCart(); }
    catch (err) { setError(err.response?.data?.message || 'Could not update item.'); }
  };
  const removeItem = async (cakeId) => {
    try { await apiClient.delete(`/basket/items/${cakeId}`); await fetchBasket(); await refreshCart(); }
    catch (err) { setError(err.response?.data?.message || 'Could not remove item.'); }
  };
  const total = Number(basket.total || (basket.items || []).reduce((sum, item) => sum + item.price * item.quantity, 0));

  const handleCheckout = async () => {
    setCheckingOut(true); setError('');
    try { await apiClient.post('/orders/checkout'); await refreshCart(); navigate('/orders'); }
    catch (err) { setError(err.response?.data?.message || 'Checkout failed.'); }
    finally { setCheckingOut(false); }
  };

  if (loading) return <p className="status">Loading your basket…</p>;
  return <div className="container basket-page">
    <div className="page-header"><div><p className="hero-label">🛒 CAKE DELIGHT</p><h1>Your Basket</h1><p>Review your delicious selections before checkout.</p></div></div>
    {error && <div className="basket-error">{error}</div>}
    {basket.items.length === 0 ? <div className="empty-basket"><div className="empty-icon">🧁</div><h2>Your basket is empty</h2><p>Looks like you haven't added any cakes yet.</p><button onClick={() => navigate('/')}>Browse Cakes</button></div> :
      <div className="basket-layout"><div className="basket-items"><div className="basket-items-header"><h2>Your Items</h2><span>{basket.items.length} {basket.items.length === 1 ? 'item' : 'items'}</span></div>
        {basket.items.map((item) => <div className="basket-card" key={item.cakeId}><div className="basket-item-info"><div className="basket-item-icon">🍰</div><div><h3>{item.name}</h3><p>₹{item.price} each</p></div></div>
          <div className="quantity-control"><button className="quantity-button" onClick={() => updateQuantity(item.cakeId, item.quantity - 1)} disabled={item.quantity <= 1}>−</button><span>{item.quantity}</span><button className="quantity-button" onClick={() => updateQuantity(item.cakeId, item.quantity + 1)}>+</button></div>
          <strong className="item-total">₹{item.price * item.quantity}</strong><button className="remove-button" onClick={() => removeItem(item.cakeId)}>Remove</button></div>)}
      </div><aside className="checkout-card"><h2>Order Summary</h2><div className="summary-row"><span>Items</span><span>{basket.items.reduce((sum, item) => sum + item.quantity, 0)}</span></div><div className="summary-row"><span>Subtotal</span><span>₹{total}</span></div><div className="summary-divider" /><div className="summary-total"><span>Total</span><strong>₹{total}</strong></div><button className="checkout-button" onClick={handleCheckout} disabled={checkingOut}>{checkingOut ? 'Placing order…' : 'Proceed to Checkout →'}</button><button className="continue-button" onClick={() => navigate('/')}>← Continue Shopping</button></aside></div>}
  </div>;
}
