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
 * - If connect() fails, only the cached promise is cleared (the client is
 *   kept: the adapter captured it at startup, and the driver safely retries
 *   connect() on the same client with a fresh topology — verified against
 *   driver 7.10.0). Clearing the client instead would leave Better Auth
 *   bound to a different instance than the cache.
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
  // Clear only the promise on failure (and swallow here to avoid an
  // unhandled rejection when nobody has awaited yet); awaiting callers
  // still see it. The client itself is retained for the adapter — a later
  // ensureMongoConnected() retries connect() on this same instance.
  promise.catch(() => {
    if (cache.promise === promise) cache.promise = null;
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

/**
 * Await a healthy connection on the shared client before use.
 *
 * Why not rely on the driver's lazy auto-connect? In driver 7.10.0,
 * autoConnect() only connects when `client.topology == null`
 * (lib/operations/execute_operation.js). After a failed connect() the
 * driver closes its topology but retains the closed object, so subsequent
 * operations reuse it and throw MongoTopologyClosedError permanently.
 * An explicit connect() call avoids that trap: it joins the in-flight
 * attempt, returns immediately when already connected, and creates a
 * fresh topology when the retained one is closed/disconnected.
 */
export async function ensureMongoConnected() {
  const client = getMongoClient();
  await client.connect();
  return client;
}

export async function getDb() {
  const client = await ensureMongoConnected();
  return client.db(process.env.MONGODB_DB_NAME || "PizzaHub");
}
