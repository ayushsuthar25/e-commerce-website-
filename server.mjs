import cors from "cors";
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";

const app = express();
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

 
app.get("/", (_request, response) => {
  response.send("Backend running");
});



const products = [
  {
    id: "vivo-v30",
    name: "vivo V30 5G",
    category: "Phone",
    description: "Slim 5G phone with bright AMOLED display and portrait camera.",
    price: 33999,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    specs: ["50MP camera", "80W fast charge"],
  },
  {
    id: "vivo-y200",
    name: "vivo Y200e 5G",
    category: "Phone",
    description: "Everyday 5G phone with long battery life and smooth scrolling.",
    price: 19999,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    specs: ["120Hz display", "5000mAh battery"],
  },
  {
    id: "vivo-t3",
    name: "vivo T3 Pro",
    category: "Phone",
    description: "Performance-focused phone for gaming, streaming, and multitasking.",
    price: 24999,
    image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=900&q=80",
    specs: ["Turbo processor", "Curved AMOLED"],
  },
  {
    id: "vivo-y18",
    name: "vivo Y18",
    category: "Phone",
    description: "Budget-friendly smartphone with a large display and clean design.",
    price: 8999,
    image: "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=900&q=80",
    specs: ["HD+ display", "All-day battery"],
  },
  {
    id: "vivo-buds-2",
    name: "vivo Buds 2",
    category: "Headphones",
    description: "Deep bass audio, active noise cancellation, comfy fit.",
    price: 3499,
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=80",
    specs: ["ANC support", "Low-latency mode"],
  },
  {
    id: "vivo-neckband-pro",
    name: "vivo Wireless Neckband Pro",
    category: "Headphones",
    description: "Lightweight neckband with punchy bass and quick magnetic controls.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=80",
    specs: ["18-hour playtime", "Fast pairing"],
  },
  {
    id: "vivo-studio-max",
    name: "vivo Studio Max",
    category: "Headphones",
    description: "Over-ear wireless headphones for music, movies, and calls.",
    price: 5999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    specs: ["40mm drivers", "Soft ear cushions"],
  },
];

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    specs: [{ type: String }],
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    contact: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      name: { type: String, required: true },
      contact: { type: String, required: true },
    },
    items: [{ type: Object, required: true }],
    totalPrice: { type: Number, required: true },
    paymentMode: { type: String, required: true },
    status: { type: String, required: true },
  },
  { timestamps: true }
);

const ProductModel = mongoose.models.Product || mongoose.model("Product", productSchema);
const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
const OrderModel = mongoose.models.Order || mongoose.model("Order", orderSchema);

let isMongoConnected = false;

async function connectMongo() {
  if (!MONGODB_URI) {
    console.log("MONGODB_URI not found. Backend will use local fallback data.");
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    isMongoConnected = true;
    await ProductModel.bulkWrite(
      products.map((product) => ({
        updateOne: {
          filter: { id: product.id },
          update: { $set: product },
          upsert: true,
        },
      }))
    );
    console.log("MongoDB connected and products synced.");
  } catch (error) {
    isMongoConnected = false;
    console.error("MongoDB connection failed:", error.message);
  }
}

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    message: "Express backend is running",
    database: isMongoConnected ? "MongoDB connected" : "MongoDB not connected",
  });
});

app.get("/api/products", async (_request, response) => {
  if (!isMongoConnected) {
    response.json(products);
    return;
  }

  const savedProducts = await ProductModel.find({}, { _id: 0, __v: 0 }).lean();
  response.json(savedProducts);
});

app.post("/api/auth/signup", async (request, response) => {
  const { name, contact, password } = request.body;

  if (!name || !contact || !password || password.length < 4) {
    response.status(400).json({ message: "Name, contact, and password are required." });
    return;
  }

  if (!isMongoConnected) {
    response.status(503).json({ message: "MongoDB is not connected." });
    return;
  }

  const existingUser = await UserModel.findOne({ contact }).lean();

  if (existingUser) {
    response.json({ name: existingUser.name, contact: existingUser.contact });
    return;
  }

  const user = await UserModel.create({ name, contact, password });
  response.status(201).json({ name: user.name, contact: user.contact });
});

app.post("/api/auth/login", async (request, response) => {
  const { contact, password } = request.body;

  if (!contact || !password) {
    response.status(400).json({ message: "Contact and password are required." });
    return;
  }

  if (!isMongoConnected) {
    response.status(503).json({ message: "MongoDB is not connected." });
    return;
  }

  let user = await UserModel.findOne({ contact }).lean();

  if (!user) {
    user = await UserModel.create({ name: contact.split("@")[0], contact, password });
  }

  response.json({ name: user.name, contact: user.contact });
});

app.post("/api/orders", async (request, response) => {
  const { user, items, totalPrice, paymentMode } = request.body;

  if (!user || !items?.length || !paymentMode) {
    response.status(400).json({ message: "User, cart items, and payment mode are required." });
    return;
  }

  if (!isMongoConnected) {
    response.status(503).json({ message: "MongoDB is not connected." });
    return;
  }

  const order = await OrderModel.create({
    user,
    items,
    totalPrice,
    paymentMode,
    status: paymentMode === "cod" ? "placed" : "paid",
  });
  response.status(201).json(order);
});

app.get("/api/orders", async (_request, response) => {
  if (!isMongoConnected) {
    response.json([]);
    return;
  }

  const savedOrders = await OrderModel.find().sort({ createdAt: -1 }).lean();
  response.json(savedOrders);
});

connectMongo().then(() => {
  app.listen(PORT, () => {
  console.log(`Express backend running on http://localhost:${PORT}`);
  });
});
