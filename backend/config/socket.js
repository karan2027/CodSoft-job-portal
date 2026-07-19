import { Server } from 'socket.io';

let io = null;
const userSockets = new Map(); // Maps userId -> socketId

export const initSocket = (server, corsOrigin) => {
  io = new Server(server, {
    cors: {
      origin: corsOrigin || '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    // Register user room for targeted notifications
    socket.on('register', (userId) => {
      if (userId) {
        userSockets.set(userId, socket.id);
        socket.join(userId);
      }
    });

    socket.on('disconnect', () => {
      for (const [userId, socketId] of userSockets.entries()) {
        if (socketId === socket.id) {
          userSockets.delete(userId);
          break;
        }
      }
    });
  });

  return io;
};

export const sendRealtimeNotification = (recipientId, notification) => {
  if (io) {
    io.to(recipientId.toString()).emit('notification_receive', notification);
  }
};

export const getIo = () => io;
export { userSockets };
