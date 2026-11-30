import { Server } from 'socket.io';
import eventBus from '../utils/eventBus.js';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(',')
        : ['http://localhost:5173', 'http://localhost:5000'],
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join user-specific room for private notifications
    socket.on('join', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        console.log(`[Socket.IO] ${socket.id} joined room user:${userId}`);
      }
    });

    // Join restaurant room for restaurant owners
    socket.on('join:restaurant', (restaurantId) => {
      if (restaurantId) {
        socket.join(`restaurant:${restaurantId}`);
        console.log(`[Socket.IO] ${socket.id} joined room restaurant:${restaurantId}`);
      }
    });

    // Join delivery room
    socket.on('join:delivery', (userId) => {
      if (userId) {
        socket.join(`delivery:${userId}`);
        console.log(`[Socket.IO] ${socket.id} joined room delivery:${userId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  // Listen to EventEmitter for order events and broadcast
  eventBus.on('order:created', (data) => {
    // Notify restaurant about new order
    io.to(`restaurant:${data.restaurantId}`).emit('order:new', data);
    // Notify admin room
    io.to('admin').emit('order:new', data);
  });

  eventBus.on('order:statusChanged', (data) => {
    // Notify customer
    io.to(`user:${data.customerId}`).emit('order:statusUpdate', data);
    // Notify restaurant
    io.to(`restaurant:${data.restaurantId}`).emit('order:statusUpdate', data);
    // Notify delivery partner if assigned
    if (data.deliveryPartnerId) {
      io.to(`delivery:${data.deliveryPartnerId}`).emit('order:statusUpdate', data);
    }
    // Notify admin
    io.to('admin').emit('order:statusUpdate', data);
  });

  eventBus.on('order:assigned', (data) => {
    // Notify delivery partner
    io.to(`delivery:${data.deliveryPartnerId}`).emit('order:assigned', data);
    // Notify customer
    io.to(`user:${data.customerId}`).emit('order:assigned', data);
  });

  return io;
}

export function getIO() {
  return io;
}
