import mongoose from 'mongoose';
import { env } from './env';

const warnDisconnected = () => console.warn('MongoDB disconnected');
mongoose.connection.on('disconnected', warnDisconnected);
mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

/** Connects once at startup and stops early, with a clear reason, if the database cannot be used. */
export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 10,
    });
  } catch (error) {
    // The URI holds the password, so it is never printed.
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Could not connect to MongoDB: ${reason}\nCheck MONGODB_URI in apps/api/.env and, on Atlas, that your IP address is allowed under Network Access.`,
    );
  }

  const db = mongoose.connection.db!;
  const server = await db.admin().command({ hello: 1 });
  if (!server.setName && server.msg !== 'isdbgrid') {
    await mongoose.disconnect();
    throw new Error('Orders need transactions. Use MongoDB Atlas, or run your local MongoDB as a replica set.');
  }

  console.log(`MongoDB connected (database: ${db.databaseName})`);
  if (db.databaseName === 'test') {
    console.warn('No database name in MONGODB_URI, so "test" is used. Add one after the host, e.g. /ifyfit');
  }
}

/** For planned shutdowns, which are not worth a warning. */
export function disconnectDB() {
  mongoose.connection.off('disconnected', warnDisconnected);
  return mongoose.disconnect();
}
