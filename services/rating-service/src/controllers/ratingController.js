const axios = require('axios');
const Rating = require('../models/Rating');

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:5002';

async function submitRating(req, res) {
  try {
    const { cakeId, score, comment } = req.body || {};
    const userId = req.userId;
    if (!cakeId || !userId || score === undefined) {
      return res.status(400).json({ message: 'cakeId and score are required' });
    }
    if (Number(score) < 1 || Number(score) > 5) {
      return res.status(400).json({ message: 'score must be between 1 and 5' });
    }

    const rating = await Rating.findOneAndUpdate(
      { cakeId, userId },
      { score: Number(score), comment: comment || '' },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(rating);
  } catch (err) {
    res.status(400).json({ message: 'Failed to submit rating', error: err.message });
  }
}

async function submitFeedback(req, res) {
  try {
    const { orderId, cakeId, score, comment } = req.body || {};
    const userId = req.userId;
    if (!userId || !orderId || !cakeId || score === undefined) {
      return res.status(400).json({ message: 'orderId, cakeId and score are required' });
    }
    if (Number(score) < 1 || Number(score) > 5) {
      return res.status(400).json({ message: 'score must be between 1 and 5' });
    }
    if (typeof comment !== 'string') {
      return res.status(400).json({ message: 'comment must be a string' });
    }

    let purchase;
    try {
      const result = await axios.get(`${ORDER_SERVICE_URL}/api/orders/verify-purchase/${encodeURIComponent(orderId)}/${encodeURIComponent(cakeId)}`, {
        headers: { 'x-user-id': userId },
        timeout: 5000,
      });
      purchase = result.data;
    } catch (err) {
      const status = err.response?.status || 502;
      return res.status(status === 404 ? 400 : 502).json({ message: 'Could not verify purchase before saving feedback' });
    }

    if (!purchase.eligible) {
      return res.status(403).json({ message: 'Feedback is allowed only for a cake purchased by this user and delivered successfully' });
    }

    const existing = await Rating.findOne({ cakeId, userId });
    if (existing && existing.orderId && existing.orderId !== orderId) {
      return res.status(409).json({ message: 'Feedback for this cake has already been submitted by this user' });
    }

    const feedback = await Rating.findOneAndUpdate(
      { cakeId, userId },
      { cakeId, userId, orderId, score: Number(score), comment: comment.trim() },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(201).json(feedback);
  } catch (err) {
    console.error('[rating-service] Feedback failed:', err.message);
    return res.status(500).json({ message: 'Failed to submit feedback' });
  }
}

async function getRatingsForCake(req, res) {
  try {
    const ratings = await Rating.find({ cakeId: req.params.cakeId }).sort({ createdAt: -1 });
    res.status(200).json({ count: ratings.length, ratings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch ratings', error: err.message });
  }
}

async function getAverageRating(req, res) {
  try {
    const result = await Rating.aggregate([
      { $match: { cakeId: req.params.cakeId } },
      { $group: { _id: '$cakeId', average: { $avg: '$score' }, count: { $sum: 1 } } },
    ]);
    if (!result.length) return res.status(200).json({ cakeId: req.params.cakeId, average: 0, count: 0 });
    res.status(200).json({ cakeId: req.params.cakeId, average: Math.round(result[0].average * 10) / 10, count: result[0].count });
  } catch (err) {
    res.status(500).json({ message: 'Failed to compute average rating', error: err.message });
  }
}

module.exports = { submitRating, submitFeedback, getRatingsForCake, getAverageRating };
