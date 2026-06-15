const express = require('express');
const {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
  getCategories,
} = require('../controllers/foodController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getFoods);
router.get('/categories', getCategories);
router.get('/:id', getFoodById);
router.post('/', protect, adminOnly, createFood);
router.put('/:id', protect, adminOnly, updateFood);
router.delete('/:id', protect, adminOnly, deleteFood);

module.exports = router;
