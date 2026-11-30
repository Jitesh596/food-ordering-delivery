import 'dotenv/config';
import http from 'node:http';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initSocket } from './sockets/socketManager.js';

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    const io = initSocket(httpServer);
    console.log('[Socket.IO] Initialized and listening for connections.');

    httpServer.listen(PORT, () => {
      console.log(`QuickBite API running at http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      io.close();
      httpServer.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  })
  .catch(error => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });
