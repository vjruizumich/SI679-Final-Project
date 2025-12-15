import { Server } from 'socket.io';
let io = null;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*", 
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected');
  });
};

const emitNewReview = (review) => {
  if (io) io.emit('newReview', review);
};

const emitUpdateReview = (review) => {
  if (io) io.emit('updateReview', review);
};

const emitDeleteReview = (reviewId) => {
  if (io) io.emit('deleteReview', reviewId);
};

export const socket = {
  initSocket,
  emitNewReview,
  emitUpdateReview,
  emitDeleteReview
};