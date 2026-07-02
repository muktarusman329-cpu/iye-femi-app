const Order = require('../models/Order');
const Food = require('../models/Food');
const PromoCode = require('../models/PromoCode');

exports.createOrder = async (req, res) => {
  try {
    const { items, customerName, customerPhone, customerEmail, deliveryAddress, paymentMethod, notes, promoCode } =
      req.body;

    if (!items?.length) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const food = await Food.findById(item.food);
      if (!food || !food.available) {
        return res.status(400).json({ success: false, message: `${item.name || 'Item'} unavailable` });
      }
      orderItems.push({
        food: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity,
        image: food.image,
      });
      totalAmount += food.price * item.quantity;
    }

    // Apply delivery fee
    const deliveryFee = totalAmount >= 5000 ? 0 : 500;

    let discountAmount = 0;
    let promoCodeUsed = '';

    if (promoCode) {
      const promo = await PromoCode.findOne({ code: promoCode.toUpperCase(), active: true });
      if (promo && (!promo.expiresAt || new Date() < promo.expiresAt) && totalAmount >= promo.minOrderAmount) {
        promoCodeUsed = promo.code;
        if (promo.discountType === 'percentage') {
          discountAmount = Math.round((totalAmount * promo.discountValue) / 100);
        } else {
          discountAmount = promo.discountValue;
        }
        discountAmount = Math.min(discountAmount, totalAmount);
      }
    }

    const finalAmount = totalAmount - discountAmount + deliveryFee;

    const order = await Order.create({
      user: req.user?._id,
      customerName,
      customerPhone,
      customerEmail: customerEmail || '',
      deliveryAddress,
      items: orderItems,
      totalAmount: finalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'cod' : 'pending',
      notes: notes || '',
      promoCodeUsed,
      discountAmount,
    });

    const populated = await Order.findById(order._id).populate('items.food');
    const io = req.app.get('io');
    if (io) io.emit('newOrder', populated);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.food');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email phone');
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date() });
    await order.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('orderStatusUpdate', { orderId: order._id, status, order });
      io.to(`order_${order._id}`).emit('orderStatusUpdate', { orderId: order._id, status, order });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getSalesSummary = async (req, res) => {
  try {
    const orders = await Order.find({ status: { $ne: 'cancelled' } });
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;
    const delivered = orders.filter((o) => o.status === 'delivered').length;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const preparing = orders.filter((o) => o.status === 'preparing').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = orders.filter((o) => new Date(o.createdAt) >= today);
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        delivered,
        pending,
        preparing,
        todayRevenue,
        todayOrders: todayOrders.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
