const Message = require('../models/Message');

const AUTO_REPLY =
  "Thanks for reaching out to Iya-Femi Restaurant! 🍲 Our team is currently offline. We'll get back to you shortly. For urgent orders, please call us directly.";

exports.getMessages = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const messages = await Message.find({ sessionId }).sort({ createdAt: 1 });
    res.json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { sessionId, content, sender, senderName, senderId } = req.body;

    const message = await Message.create({
      sessionId,
      content,
      sender: sender || 'customer',
      senderName: senderName || 'Guest',
      senderId,
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`chat_${sessionId}`).emit('newMessage', message);
      if (sender === 'customer') {
        io.emit('adminNewMessage', message);
      }
    }

    if (sender === 'customer') {
      const adminOnline = io?.sockets?.adapter?.rooms?.has('admin_room');
      if (!adminOnline) {
        const autoReply = await Message.create({
          sessionId,
          content: AUTO_REPLY,
          sender: 'system',
          senderName: 'Iya-Femi Support',
        });
        if (io) io.to(`chat_${sessionId}`).emit('newMessage', autoReply);
        return res.status(201).json({ success: true, data: message, autoReply });
      }
    }

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllSessions = async (req, res) => {
  try {
    const sessions = await Message.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$sessionId',
          lastMessage: { $first: '$content' },
          senderName: { $first: '$senderName' },
          updatedAt: { $first: '$createdAt' },
          unread: { $sum: { $cond: [{ $and: [{ $eq: ['$sender', 'customer'] }, { $eq: ['$read', false] }] }, 1, 0] } },
        },
      },
      { $sort: { updatedAt: -1 } },
    ]);
    res.json({ success: true, data: sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.markRead = async (req, res) => {
  try {
    await Message.updateMany({ sessionId: req.params.sessionId, read: false }, { read: true });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
