const express = require('express');
const { validatePromo, createPromo, getPromos } = require('../controllers/promoController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/validate', validatePromo);
router.post('/', protect, adminOnly, createPromo);
router.get('/', protect, adminOnly, getPromos);

module.exports = router;
