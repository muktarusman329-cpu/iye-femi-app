const Order = require('../models/Order');
const Message = require('../models/Message');

const setupSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('joinOrder', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    socket.on('joinChat', (sessionId) => {
      socket.join(`chat_${sessionId}`);
    });

    socket.on('adminOnline', () => {
      socket.join('admin_room');
    });

    socket.on('sendChatMessage', async (data) => {
      try {
        const message = await Message.create({
          sessionId: data.sessionId,
          content: data.content,
          sender: data.sender,
          senderName: data.senderName,
          senderId: data.senderId,
        });
        io.to(`chat_${data.sessionId}`).emit('newMessage', message);
        if (data.sender === 'customer') {
          io.emit('adminNewMessage', message);
        }
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupSockets;
