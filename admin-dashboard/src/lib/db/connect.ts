import 'server-only';
import mongoose from 'mongoose';

const CONNECTION_ERRORS = new Set([
  'MongooseServerSelectionError',
  'MongoServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
]);

export const isConnectionError = (error: unknown): boolean =>
  error instanceof Error && CONNECTION_ERRORS.has(error.name);

type DuplicateKeyError = Error & { code: 11000; keyPattern: Record<string, unknown> };

export const isDuplicateKeyError = (error: unknown): error is DuplicateKeyError =>
  error instanceof Error &&
  'code' in error &&
  error.code === 11000 &&
  'keyPattern' in error &&
  typeof error.keyPattern === 'object' &&
  error.keyPattern !== null;

const cache = globalThis as typeof globalThis & { mongooseConnection?: Promise<typeof mongoose> };

export const connectDb = (): Promise<typeof mongoose> => {
  if (cache.mongooseConnection) {
    return cache.mongooseConnection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Konfiguration unvollständig: MONGODB_URI fehlt. (siehe admin-dashboard/.env-example)');
  }

  cache.mongooseConnection = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: false,
      autoCreate: false,
      bufferCommands: false,
    })
    .catch((error: unknown) => {
      delete cache.mongooseConnection;
      throw error;
    });

  return cache.mongooseConnection;
};
