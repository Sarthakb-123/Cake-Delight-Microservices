const express = require('express');
const { submitRating, submitFeedback, getRatingsForCake, getAverageRating } = require('../controllers/ratingController');
const router = express.Router();

router.post('/', submitRating);
router.post('/feedback', submitFeedback);
router.get('/:cakeId/average', getAverageRating);
router.get('/:cakeId', getRatingsForCake);

module.exports = router;
