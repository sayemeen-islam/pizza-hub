/**
 * PizzaHub demo seed — creates 7 demo accounts (1 admin, 3 vendors, 3 customers)
 * through the EXISTING Better Auth email/password flow (Better Auth hashes the
 * passwords), then applies demo role/vendor fields directly in MongoDB via a
 * trusted server-side process (required for the admin role, which public
 * registration deliberately cannot assign).
 *
 * Idempotent: existing accounts keep their password/name/image; safe updates
 * only fix role / businessName / subscription fields. Menu items, orders and
 * the demo transaction are inserted only when missing (checked by natural keys).
 *
 * Usage (from pizza-hub/):
 *   node --env-file=.env scripts/seed-demo.mjs
 *
 * Optional env:
 *   SEED_DEMO_PASSWORD   demo password (default: the documented demo password)
 *   SEED_DATABASE_NAME   target database (default: PizzaHub, the app's DB)
 *   SEED_ALLOW_PRODUCTION=true  required to seed when NODE_ENV=production
 */
import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth.js";

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "PizzaHub@Demo123";
const DB_NAME = process.env.SEED_DATABASE_NAME || "PizzaHub";

if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PRODUCTION !== "true") {
  console.error("[seed] Refusing to seed while NODE_ENV=production. Set SEED_ALLOW_PRODUCTION=true to override explicitly.");
  process.exit(1);
}

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
const PIZZA_1 = IMG("1513104890138-7c749659a591");
const PIZZA_2 = IMG("1565299624946-b28f40a0ae38");
const PIZZA_3 = IMG("1574071318508-1cdbab80d002");

const ACCOUNTS = [
  { name: "PizzaHub Admin", email: "admin@pizzahub.demo", role: "admin" },
  { name: "Tanvir Hasan", email: "tanvir@pizzahub.demo", role: "vendor", businessName: "Dhaka Pizza House", subscriptionPlan: "premium" },
  { name: "Arif Rahman", email: "arif@pizzahub.demo", role: "vendor", businessName: "Italian Oven BD", subscriptionPlan: "free" },
  { name: "Nusrat Ahmed", email: "nusrat.vendor@pizzahub.demo", role: "vendor", businessName: "Oven & Crust", subscriptionPlan: "free" },
  { name: "Rahim Ahmed", email: "rahim@pizzahub.demo", role: "customer" },
  { name: "Nusrat Jahan", email: "nusrat.customer@pizzahub.demo", role: "customer" },
  { name: "Samiul Islam", email: "samiul@pizzahub.demo", role: "customer" },
];

const VENDOR_LOCATION = {
  "tanvir@pizzahub.demo": "Dhanmondi, Dhaka",
  "arif@pizzahub.demo": "Banani, Dhaka",
  "nusrat.vendor@pizzahub.demo": "Uttara, Dhaka",
};

// status: approved | pending | rejected | inactive
const MENU_ITEMS = [
  // Tanvir — Dhaka Pizza House (Premium)
  { vendor: "tanvir@pizzahub.demo", itemName: "Smoked Chicken Margherita", category: "Classic Pizzas", description: "San Marzano tomato, smoked chicken, fior di latte and basil on a blistered crust.", price: 12.99, images: [PIZZA_1], status: "approved" },
  { vendor: "tanvir@pizzahub.demo", itemName: "Beef Pepperoni Feast", category: "Meat Lovers", description: "Beef pepperoni, mozzarella pull and a drizzle of hot honey.", price: 16.5, images: [PIZZA_2], status: "approved" },
  { vendor: "tanvir@pizzahub.demo", itemName: "Basil Pesto Veggie", category: "Vegetarian Pizzas", description: "Pesto base, grilled zucchini, peppers and red onion.", price: 11.25, images: [PIZZA_3], status: "approved" },
  { vendor: "tanvir@pizzahub.demo", itemName: "Truffle Mushroom Gourmet", category: "Specialty / Gourmet Pizzas", description: "Wild mushrooms, truffle oil and parmesan snow. Awaiting admin tasting.", price: 18.0, images: [PIZZA_1], status: "pending" },
  { vendor: "tanvir@pizzahub.demo", itemName: "Garlic Butter Crust Bites", category: "Sides & Appetizers", description: "Seasonal side — currently off the board while the recipe is reworked.", price: 6.5, images: [PIZZA_2], status: "inactive" },
  // Arif — Italian Oven BD (Free)
  { vendor: "arif@pizzahub.demo", itemName: "Napoli Margherita", category: "Classic Pizzas", description: "The Banani original: wood-fired, leopard-spotted, unapologetically simple.", price: 10.99, images: [PIZZA_2], status: "approved" },
  { vendor: "arif@pizzahub.demo", itemName: "Spicy Meatball Marinara", category: "Meat Lovers", description: "Hand-rolled meatballs, marinara heat and smoked mozzarella.", price: 14.75, images: [PIZZA_1], status: "approved" },
  { vendor: "arif@pizzahub.demo", itemName: "Tiramisu Cup", category: "Beverages & Desserts", description: "Espresso-soaked layers. Rejected in review for a missing allergen note — fix coming.", price: 7.25, images: [PIZZA_3], status: "rejected" },
  // Nusrat — Oven & Crust (Free)
  { vendor: "nusrat.vendor@pizzahub.demo", itemName: "BBQ Chicken Blast", category: "Meat Lovers", description: "Charred BBQ chicken, caramelized onion and coriander oil.", price: 13.99, images: [PIZZA_3], status: "approved" },
  { vendor: "nusrat.vendor@pizzahub.demo", itemName: "Garden Veggie Supreme", category: "Vegetarian Pizzas", description: "Everything from the garden on a whole-wheat crust. In the approval queue.", price: 11.5, images: [PIZZA_2], status: "pending" },
  { vendor: "nusrat.vendor@pizzahub.demo", itemName: "Choco Lava Cake", category: "Beverages & Desserts", description: "Molten-center chocolate cake, baked to order.", price: 6.99, images: [PIZZA_1], status: "approved" },
];

// status: pending | accepted | rejected | cancelled ; days: offset from today for deliveryDate
const ORDERS = [
  { customer: "rahim@pizzahub.demo", vendor: "tanvir@pizzahub.demo", itemName: "Smoked Chicken Margherita", status: "pending", days: 2, address: "House 12, Road 5, Dhanmondi, Dhaka", message: "Less spicy please, extra basil." },
  { customer: "nusrat.customer@pizzahub.demo", vendor: "tanvir@pizzahub.demo", itemName: "Beef Pepperoni Feast", status: "accepted", days: 1, address: "Flat 7B, Banani 11, Dhaka", message: "Ring the bell twice — gate is shy." },
  { customer: "samiul@pizzahub.demo", vendor: "tanvir@pizzahub.demo", itemName: "Basil Pesto Veggie", status: "accepted", days: 4, address: "Road 27, Banani, Dhaka", message: "" },
  { customer: "samiul@pizzahub.demo", vendor: "arif@pizzahub.demo", itemName: "Napoli Margherita", status: "rejected", days: -1, address: "Sector 7, Uttara, Dhaka", message: "Double mozzarella if possible." },
  { customer: "nusrat.customer@pizzahub.demo", vendor: "arif@pizzahub.demo", itemName: "Spicy Meatball Marinara", status: "pending", days: 3, address: "House 3, Road 12, Banani, Dhaka", message: "Medium heat, not the full blast." },
  { customer: "rahim@pizzahub.demo", vendor: "nusrat.vendor@pizzahub.demo", itemName: "BBQ Chicken Blast", status: "cancelled", days: -2, address: "Sector 11, Uttara, Dhaka", message: "Plans changed, sorry kitchen!" },
  { customer: "samiul@pizzahub.demo", vendor: "nusrat.vendor@pizzahub.demo", itemName: "Choco Lava Cake", status: "pending", days: 1, address: "House 9, Road 2, Uttara, Dhaka", message: "Warm it slightly, please." },
];

const dayStr = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set (run with --env-file=.env)");
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  const users = db.collection("user");
  const itemsCol = db.collection("menuItems");
  const ordersCol = db.collection("orders");
  const txCol = db.collection("transactions");

  console.log(`[seed] target database: ${DB_NAME}`);

  // 1) Accounts via existing Better Auth signup (hashes generated by Better Auth)
  const byEmail = new Map();
  for (const acc of ACCOUNTS) {
    let existing = await users.findOne({ email: acc.email });
    if (!existing) {
      const res = await auth.api.signUpEmail({
        body: {
          name: acc.name,
          email: acc.email,
          password: DEMO_PASSWORD,
          role: acc.role === "admin" ? "customer" : acc.role, // hook would sanitize admin anyway; promotion happens below
          businessName: acc.businessName,
        },
      });
      existing = await users.findOne({ email: acc.email });
      if (!existing) throw new Error(`signup succeeded but user not found for ${acc.email} (res=${JSON.stringify(res?.user?.email)})`);
      console.log(`[seed] created ${acc.email}`);
    } else {
      console.log(`[seed] exists  ${acc.email} (password/name preserved)`);
    }

    // Safe demo-field updates only (never password/image/name)
    const set = { role: acc.role };
    if (acc.role === "vendor") {
      set.businessName = acc.businessName;
      set.subscriptionPlan = acc.subscriptionPlan;
      if (acc.subscriptionPlan === "premium") {
        const cur = existing.subscriptionExpiresAt ? new Date(existing.subscriptionExpiresAt) : null;
        if (!cur || cur <= new Date()) set.subscriptionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      } else {
        set.subscriptionExpiresAt = null;
      }
    }
    if (acc.role === "customer") set.subscriptionPlan = (await users.findOne({ _id: existing._id }))?.subscriptionPlan || "free";
    await users.updateOne({ _id: existing._id }, { $set: set });
    byEmail.set(acc.email, await users.findOne({ _id: existing._id }));
  }

  // 2) Menu items (natural key: vendorId + itemName)
  const itemByVendorAndName = new Map();
  let itemsCreated = 0;
  for (const [i, mi] of MENU_ITEMS.entries()) {
    const vendor = byEmail.get(mi.vendor);
    const vendorId = String(vendor._id);
    const key = `${vendorId}|${mi.itemName}`;
    let doc = await itemsCol.findOne({ vendorId, itemName: mi.itemName });
    if (!doc) {
      doc = {
        vendorId,
        itemName: mi.itemName,
        category: mi.category,
        description: mi.description,
        price: mi.price,
        location: VENDOR_LOCATION[mi.vendor],
        images: mi.images,
        businessName: vendor.businessName,
        status: mi.status,
        isActive: mi.status !== "inactive",
        createdAt: daysAgo(10 - i),
        updatedAt: daysAgo(10 - i),
      };
      const { insertedId } = await itemsCol.insertOne(doc);
      doc._id = insertedId;
      itemsCreated++;
    }
    itemByVendorAndName.set(key, doc);
  }
  console.log(`[seed] menu items: ${itemsCreated} created, ${MENU_ITEMS.length - itemsCreated} already present`);

  // 3) Orders (natural key: customerId + itemId + deliveryDate)
  let ordersCreated = 0;
  for (const [i, o] of ORDERS.entries()) {
    const customer = byEmail.get(o.customer);
    const vendor = byEmail.get(o.vendor);
    const item = itemByVendorAndName.get(`${String(vendor._id)}|${o.itemName}`);
    if (!item) throw new Error(`order references missing item ${o.vendor}/${o.itemName}`);
    const deliveryDate = dayStr(o.days);
    const exists = await ordersCol.findOne({ customerId: String(customer._id), itemId: String(item._id), deliveryDate });
    if (!exists) {
      await ordersCol.insertOne({
        itemId: String(item._id),
        vendorId: String(vendor._id),
        customerId: String(customer._id),
        itemName: item.itemName,
        itemImage: item.images?.[0] || "",
        price: item.price,
        businessName: item.businessName,
        deliveryDate,
        deliveryAddress: o.address,
        message: o.message,
        status: o.status,
        createdAt: daysAgo(6 - i),
      });
      ordersCreated++;
    }
  }
  console.log(`[seed] orders: ${ordersCreated} created, ${ORDERS.length - ordersCreated} already present`);

  // 4) ONE clearly-labelled demo transaction for the Premium vendor.
  //    Status stays "pending" — this is NOT a verified Stripe payment.
  const tanvir = byEmail.get("tanvir@pizzahub.demo");
  const demoSessionId = "cs_demo_seed_tanvir_premium";
  const txExists = await txCol.findOne({ stripeSessionId: demoSessionId });
  if (!txExists) {
    await txCol.insertOne({
      vendorId: String(tanvir._id),
      plan: "premium",
      amount: 0,
      currency: "USD",
      stripeSessionId: demoSessionId,
      stripeSubscriptionId: null,
      stripePaymentIntentId: null,
      status: "pending",
      source: "demo-seed",
      createdAt: daysAgo(3),
    });
    console.log("[seed] demo transaction (pending, not a verified payment) created");
  } else {
    console.log("[seed] demo transaction already present");
  }

  console.log("[seed] done.");
  console.log("[seed] accounts:");
  for (const acc of ACCOUNTS) {
    const u = byEmail.get(acc.email);
    console.log(`  - ${acc.email} | ${u.role} | ${u.businessName || "-"} | plan=${u.subscriptionPlan || "free"}`);
  }
  await client.close();
  // Better Auth's module-level MongoClient keeps the event loop alive; exit explicitly.
  process.exit(0);
}

main().catch((e) => {
  console.error("[seed] FAILED:", e?.message || e);
  process.exit(1);
});
