import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';

const STATUSES = ['CONFIRMED', 'PREPARING', 'DISPATCHED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const LABELS = { CONFIRMED: 'Confirmed', PREPARING: 'Preparing', DISPATCHED: 'Dispatched', OUT_FOR_DELIVERY: 'Out for Delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' };

function StatusTracker({ order }) {
  if (order.status === 'CANCELLED') return <div className="status-cancelled">✕ Order Cancelled</div>;
  const current = STATUSES.indexOf(order.status);
  return <div className="status-tracker">
    {STATUSES.map((status, index) => <div className={`status-step ${index <= current ? 'active' : ''}`} key={status}><span>{index <= current ? '✓' : index + 1}</span><small>{LABELS[status]}</small></div>)}
  </div>;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notifications, setNotifications] = useState({});
  const [checking, setChecking] = useState({});
  const [feedback, setFeedback] = useState({});
  const [feedbackBusy, setFeedbackBusy] = useState({});
  const [feedbackMessage, setFeedbackMessage] = useState({});

  const loadOrders = async () => {
    try { const res = await apiClient.get('/orders'); setOrders(res.data.orders); }
    catch (err) { setError(err.response?.data?.message || 'Could not load orders.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadOrders(); }, []);

  const checkNotification = async (orderId) => {
    setChecking((p) => ({ ...p, [orderId]: true }));
    try { const res = await apiClient.get(`/notifications/${orderId}`); setNotifications((p) => ({ ...p, [orderId]: res.data.notifications })); }
    catch { setNotifications((p) => ({ ...p, [orderId]: [] })); }
    finally { setChecking((p) => ({ ...p, [orderId]: false })); }
  };

  const submitFeedback = async (order, cakeId) => {
    const form = feedback[`${order._id}-${cakeId}`] || { score: 5, comment: '' };
    setFeedbackBusy((p) => ({ ...p, [`${order._id}-${cakeId}`]: true }));
    setFeedbackMessage((p) => ({ ...p, [`${order._id}-${cakeId}`]: '' }));
    try {
      await apiClient.post('/ratings/feedback', { orderId: order._id, cakeId, score: Number(form.score), comment: form.comment });
      setFeedbackMessage((p) => ({ ...p, [`${order._id}-${cakeId}`]: 'Feedback submitted successfully.' }));
    } catch (err) {
      setFeedbackMessage((p) => ({ ...p, [`${order._id}-${cakeId}`]: err.response?.data?.message || 'Could not submit feedback.' }));
    } finally { setFeedbackBusy((p) => ({ ...p, [`${order._id}-${cakeId}`]: false })); }
  };

  const updateFeedback = (key, patch) => setFeedback((p) => ({ ...p, [key]: { score: 5, comment: '', ...p[key], ...patch } }));

  if (loading) return <p className="status">Loading your orders…</p>;
  return <div className="container orders-page">
    <div className="page-header"><div><p className="hero-label">📦 CAKE DELIGHT</p><h1>My Orders</h1><p>Track your cake orders, status history, and post-purchase feedback.</p></div></div>
    {error && <div className="basket-error">{error}</div>}
    {orders.length === 0 ? <div className="empty-basket"><div className="empty-icon">🎂</div><h2>No orders yet</h2><p>You haven't placed an order yet. Your next celebration could start here!</p></div> :
      <div className="orders-list"><div className="orders-summary"><h2>Order History</h2><span>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span></div>
        {orders.map((order) => <div className="order-card" key={order._id}>
          <div className="order-header"><div><span className="order-label">ORDER</span><h3>#{order._id.slice(-6)}</h3></div><span className={`badge ${order.status === 'DELIVERED' ? 'completed' : 'pending'}`}>{LABELS[order.status] || order.status}</span></div>
          <StatusTracker order={order} />
          <div className="status-history"><strong>Status History</strong>{(order.statusHistory || []).map((h, i) => <div key={`${h.changedAt}-${i}`}><span>{LABELS[h.newStatus] || h.newStatus}</span><small>{new Date(h.changedAt).toLocaleString()}</small></div>)}</div>
          <div className="order-items">{order.items.map((item) => <div className="order-item" key={item.cakeId}><div className="order-item-icon">🍰</div><div className="order-item-details"><strong>{item.name}</strong><span>₹{item.price} × {item.quantity}</span></div><strong>₹{item.price * item.quantity}</strong></div>)}</div>
          <div className="order-footer"><div className="order-total"><span>Total</span><strong>₹{order.totalAmount}</strong></div><button className="secondary notification-button" onClick={() => checkNotification(order._id)} disabled={checking[order._id]}>{checking[order._id] ? 'Checking…' : 'Check notification status'}</button></div>
          {notifications[order._id] && <div className="notification-panel"><div className="notification-title">🔔 Notification Status</div>{notifications[order._id].length === 0 ? <p className="notification-empty">No notification found yet.</p> : notifications[order._id].map((n) => <div className="notification-row" key={n._id}><div><strong>{n.channel}</strong><p>{n.message}</p></div><span className={`notification-status ${n.deliveryStatus === 'SENT' ? 'sent' : 'failed'}`}>{n.deliveryStatus}</span></div>)}</div>}
          {order.status === 'DELIVERED' && <div className="feedback-panel"><h3>⭐ Share feedback</h3><p>Tell us about the cakes from this successful purchase.</p>{order.items.map((item) => { const key = `${order._id}-${item.cakeId}`; const form = feedback[key] || { score: 5, comment: '' }; return <div className="feedback-item" key={item.cakeId}><strong>{item.name}</strong><div className="feedback-controls"><select value={form.score} onChange={(e) => updateFeedback(key, { score: e.target.value })}><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Very poor</option></select><textarea placeholder="What did you think?" value={form.comment} onChange={(e) => updateFeedback(key, { comment: e.target.value })} /><button onClick={() => submitFeedback(order, item.cakeId)} disabled={feedbackBusy[key]}>{feedbackBusy[key] ? 'Submitting…' : 'Submit feedback'}</button></div>{feedbackMessage[key] && <p className="feedback-message">{feedbackMessage[key]}</p>}</div>; })}</div>}
        </div>)}
      </div>}
  </div>;
}
