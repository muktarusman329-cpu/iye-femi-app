const axios = require('axios');
const Order = require('../models/Order');

exports.initializePayment = async (req, res) => {
  try {
    const { email, amount, orderId } = req.body;
    const reference = `IF-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email,
        amount: Math.round(amount * 100),
        reference,
        callback_url: `${process.env.FRONTEND_URL}/checkout/verify`,
        metadata: { orderId, custom_fields: [{ display_name: 'Order ID', variable_name: 'order_id', value: orderId }] },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    await Order.findByIdAndUpdate(orderId, { paystackReference: reference });

    res.json({
      success: true,
      data: {
        authorization_url: response.data.data.authorization_url,
        access_code: response.data.data.access_code,
        reference,
      },
    });
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    res.status(500).json({ success: false, message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { reference } = req.query;

    const response = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    });

    const { status, metadata } = response.data.data;
    const orderId = metadata?.orderId;

    if (status === 'success' && orderId) {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { paymentStatus: 'paid' },
        { new: true }
      );

      const io = req.app.get('io');
      if (io && order) io.emit('paymentVerified', { orderId: order._id, order });

      return res.json({ success: true, data: { verified: true, order } });
    }

    res.json({ success: false, message: 'Payment verification failed' });
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    res.status(500).json({ success: false, message });
  }
};
