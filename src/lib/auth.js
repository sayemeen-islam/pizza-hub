import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

// Reusable cached MongoClient (module-level singleton for dev HMR + serverless reuse)
const globalForMongo = globalThis;
if (!globalForMongo._pizzaHubMongoClient) {
  globalForMongo._pizzaHubMongoClient = new MongoClient(process.env.MONGODB_URI);
}
const client = globalForMongo._pizzaHubMongoClient;
const db = client.db("PizzaHub");

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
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
