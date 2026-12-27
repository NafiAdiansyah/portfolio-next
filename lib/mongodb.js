import { MongoClient } from 'mongodb';

const globalForMongo = globalThis;

export async function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri);
    globalForMongo._mongoClientPromise = client.connect().catch((err) => {
      globalForMongo._mongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalForMongo._mongoClientPromise;
  const dbName = process.env.MONGODB_DB || 'portfolio';
  return client.db(dbName);
}
