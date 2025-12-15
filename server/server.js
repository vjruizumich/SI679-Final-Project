import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

import { userRouter } from './routes/userRoutes.js';
import { gameRouter } from './routes/gameRoutes.js';
import { reviewRouter } from './routes/reviewRoutes.js';
import { socket } from './socket/clientUpdate.js';
import { reviewService } from './services/reviewService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 6790;

app.use(cors());
app.use(express.json());

socket.initSocket(server);
reviewService.watchReviews().catch(console.error);

app.use('/api/users', userRouter);
app.use('/api/games', gameRouter);
app.use('/api/reviews', reviewRouter);
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err.stack);
  res.status(500).json({ 
    error: 'Internal Server Error', 
    message: err.message 
  });
});

const clientBuildPath = path.join(__dirname, 'client/build');
app.use(express.static(clientBuildPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

server.listen(port, () => {
    console.log(`Server running on port ${port}`);
});