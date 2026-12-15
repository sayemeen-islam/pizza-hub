import { auth, mongoClient } from "@/lib/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";

const { POST: betterAuthPOST, GET: betterAuthGET } = toNextJsHandler(auth);

// Ensure the shared client's topology is healthy before Better Auth runs
// operations. After a failed cold-start connect(), the driver retains a
// CLOSED topology and its lazy auto-connect won't recreate it (it only
// connects when topology == null), so operations fail permanently with
// MongoTopologyClosedError. An explicit connect() joins the in-flight
// attempt, is a no-op when already connected, and rebuilds the topology
// when closed. If MongoDB is unreachable this rejects and the request
// fails honestly; the next request retries — nothing is cached broken.
async function withConnectedMongo(handler, req) {
  await mongoClient.connect();
  return handler(req);
}

export function POST(req) {
  return withConnectedMongo(betterAuthPOST, req);
}

export function GET(req) {
  return withConnectedMongo(betterAuthGET, req);
}
