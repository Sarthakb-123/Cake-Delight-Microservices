const express = require('express');
const {
  listCakes,
  getCakeById,
  createCake,
  updateCake,
  deleteCake,
} = require('../controllers/catalogController');

const router = express.Router();

router.get('/', listCakes);
router.get('/:id', getCakeById);
router.post('/', createCake);
router.put('/:id', updateCake);
router.delete('/:id', deleteCake);

module.exports = router;
