import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import RatingStars from './RatingStars';
import { useAuth } from '../context/AppContext';

export default function CakeCard({ cake, onAddToBasket }) {
  const { isAuthenticated } = useAuth();
  const [average, setAverage] = useState(null);
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    apiClient.get(`/ratings/${cake._id}/average`).then((res) => {
      if (mounted) { setAverage(res.data.average); setCount(res.data.count); }
    }).catch(() => {});
    return () => { mounted = false; };
  }, [cake._id]);

  const submitRating = async (score) => {
    if (!isAuthenticated) { setMessage('Please log in to rate cakes.'); return; }
    try {
      await apiClient.post('/ratings', { cakeId: cake._id, score });
      const res = await apiClient.get(`/ratings/${cake._id}/average`);
      setAverage(res.data.average); setCount(res.data.count); setMessage('Thanks for rating!');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) { setMessage(err.response?.data?.message || 'Could not submit rating.'); }
  };

  return <div className="cake-card">
    <div className="cake-image-wrapper"><img src={cake.imageUrl || 'https://placehold.co/300x180?text=Cake+Delight'} alt={cake.name} />{!cake.availability && <span className="availability-badge unavailable">Unavailable</span>}</div>
    <div className="cake-content">
      <span className="cake-category">{cake.category}</span><h3>{cake.name}</h3><p className="cake-description">{cake.description}</p>
      <div className="cake-rating">{average !== null && count > 0 ? <><span className="rating-average">★ {average}</span><span className="rating-count">({count} rating{count !== 1 ? 's' : ''})</span></> : <span className="rating-count">No ratings yet</span>}</div>
      <RatingStars onSubmit={submitRating} />{message && <p className="rating-message">{message}</p>}
      <div className="cake-footer"><span className="price">₹{cake.price}</span><button onClick={() => onAddToBasket(cake)} disabled={!cake.availability}>{cake.availability ? 'Add to Basket' : 'Unavailable'}</button></div>
    </div>
  </div>;
}
