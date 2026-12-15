import { MongoClient } from "mongodb";

/**
 * Shared MongoDB client for serverless (Next.js/Vercel) reuse.
 *
 * - One client per warm instance, cached on globalThis so HMR/module reloads
 *   don't create duplicates within the same instance. (Each Vercel instance
 *   still has its own client — a global cache cannot span instances.)
 * - connect() is started once and the in-flight promise is shared, so
 *   concurrent first requests await the same connection instead of racing.
 * - If the cached client's topology has been closed (hasBeenClosed), it is
 *   discarded and replaced — a closed MongoClient can never reconnect.
 * - If connect() fails, the cache entry is cleared so the next request can
 *   retry with a fresh client instead of reusing a rejected promise forever.
 * - The shared client is NEVER closed by application code. Closing is only
 *   for standalone scripts (e.g. scripts/seed-demo.mjs) with their own client.
 */
const globalForMongo = globalThis;

if (!globalForMongo.__pizzaHubMongoCache) {
  globalForMongo.__pizzaHubMongoCache = { client: null, promise: null };
}
const cache = globalForMongo.__pizzaHubMongoCache;

function createClient() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not set");
  }
  const client = new MongoClient(process.env.MONGODB_URI);
  const promise = client.connect();
  // Clear the cache on failure (and swallow here to avoid an unhandled
  // rejection when nobody has awaited yet); awaiting callers still see it.
  promise.catch(() => {
    if (cache.client === client) {
      cache.client = null;
      cache.promise = null;
    }
  });
  cache.client = client;
  cache.promise = promise;
  return client;
}

export function getMongoClient() {
  if (cache.client?.s?.hasBeenClosed) {
    cache.client = null;
    cache.promise = null;
  }
  if (!cache.client) createClient();
  return cache.client;
}

export async function getDb() {
  getMongoClient();
  const client = await cache.promise;
  return client.db(process.env.MONGODB_DB_NAME || "PizzaHub");
}
