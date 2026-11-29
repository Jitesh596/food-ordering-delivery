import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { seedIfEmpty } from '../utils/seedData.js';

let memoryServer = null;

function isLocalMongoUri(uri = '') {
  return /^mongodb:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(uri);
}

async function startEmbeddedMongo() {
  // Point mongodb-memory-server cache to a project-local directory so it
  // works in sandboxed / restricted environments where ~/.cache is blocked.
  const cacheDir = path.resolve(process.cwd(), '.mongodb-data', 'mongoms');
  fs.mkdirSync(cacheDir, { recursive: true });
  process.env.MONGOMS_DOWNLOAD_DIR  = cacheDir;
  process.env.MONGOMS_SYSTEM_BINARY = '';          // ensure it downloads its own
  process.env.MONGOMS_PREFER_GLOBAL_PATH = '';     // don't use global path

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = path.resolve(process.cwd(), '.mongodb-data');
  fs.mkdirSync(dbPath, { recursive: true });

  try {
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'quickbite', dbPath, storageEngine: 'wiredTiger' }
    });
  } catch {
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'quickbite' }
    });
  }
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`MongoDB connected (embedded dev server): ${mongoose.connection.name}`);
  await seedIfEmpty();
}

export async function connectDB() {
  mongoose.set('strictQuery', true);
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quickbite';
  const useMemory = process.env.USE_MEMORY_DB === 'true';

  if (useMemory) {
    await startEmbeddedMongo();
    return;
  }

  const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
  const local = isLocalMongoUri(uri);

  try {
    await mongoose.connect(uri, local && !isProd ? { serverSelectionTimeoutMS: 2500 } : undefined);
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
    if (!isProd) {
      await seedIfEmpty();
    }
  } catch (error) {
    if (!isProd && local) {
      console.warn(`Local MongoDB unavailable (${error.message}). Starting embedded MongoDB for development...`);
      await startEmbeddedMongo();
      return;
    }
    throw error;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
