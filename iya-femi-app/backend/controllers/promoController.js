const PromoCode = require('../models/PromoCode');

exports.validatePromo = async (req, res) => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Promo code is required' });
    }

    const promo = await PromoCode.findOne({ code: code.toUpperCase() });

    if (!promo) {
      return res.status(404).json({ success: false, message: 'Invalid promo code' });
    }

    if (!promo.active) {
      return res.status(400).json({ success: false, message: 'Promo code is no longer active' });
    }

    if (promo.expiresAt && new Date() > promo.expiresAt) {
      return res.status(400).json({ success: false, message: 'Promo code has expired' });
    }

    if (subtotal < promo.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₦${promo.minOrderAmount} required for this promo`,
      });
    }

    let discount = 0;
    if (promo.discountType === 'percentage') {
      discount = Math.round((subtotal * promo.discountValue) / 100);
    } else {
      discount = promo.discountValue;
    }

    // Ensure discount does not exceed subtotal
    discount = Math.min(discount, subtotal);

    res.json({
      success: true,
      data: {
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        discountAmount: discount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createPromo = async (req, res) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, expiresAt, active } = req.body;
    const exists = await PromoCode.findOne({ code: code.toUpperCase() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Promo code already exists' });
    }

    const promo = await PromoCode.create({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderAmount: minOrderAmount || 0,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      active: active !== undefined ? active : true,
    });

    res.status(201).json({ success: true, data: promo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPromos = async (req, res) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 });
    res.json({ success: true, count: promos.length, data: promos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
