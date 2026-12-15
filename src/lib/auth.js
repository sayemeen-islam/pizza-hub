import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getMongoClient } from "./mongodb";

// Shared, reusable client (see src/lib/mongodb.js). It is connected once and
// never closed by application code; a closed cached client is replaced.
const client = getMongoClient();
export const mongoClient = client;
const db = client.db(process.env.MONGODB_DB_NAME || "PizzaHub");

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");

export const auth = betterAuth({
  // Passing `client` would enable the adapter's withTransaction wrapper,
  // whose internal retries amplify Atlas primary-election windows
  // (ReplicaSetNoPrimary). Auth flows here need no multi-document
  // transactions, so run operations directly on the shared connection.
  database: mongodbAdapter(db, { client, transaction: false }),
  baseURL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
      },
    }),
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const allowedRoles = ["customer", "vendor"];
          const role = allowedRoles.includes(user.role) ? user.role : "customer";
          return {
            data: {
              ...user,
              role,
              subscriptionPlan: "free",
              subscriptionExpiresAt: null,
              isBlocked: false,
            },
          };
        },
      },
    },
  },
});
