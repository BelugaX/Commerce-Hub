import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);
const JWT_SECRET = process.env.SESSION_SECRET || "secret_key_change_me";

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Middleware to verify JWT and check for specific roles
function authorize(roles: string[] = []) {
  return (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: "Unauthorized: No token provided" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ message: "Forbidden: Invalid token" });
      
      if (roles.length && !roles.includes(user.role)) {
        return res.status(403).json({ message: "Forbidden: Insufficient permissions" });
      }

      req.user = user;
      next();
    });
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === Auth Routes ===

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({ ...input, password: hashedPassword });
      
      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
      
      res.status(201).json({ token, user });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || !(await comparePasswords(password, user.password))) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
      res.json({ token, user });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.auth.me.path, authorize(), async (req: any, res) => {
    const user = await storage.getUser(req.user.id);
    if (!user) return res.status(401).json({ message: "User not found" });
    res.json(user);
  });

  // === Product Routes ===

  app.get(api.products.list.path, async (req, res) => {
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
    const search = req.query.search as string | undefined;
    const products = await storage.getProducts(categoryId, search);
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.post(api.products.create.path, authorize(['seller', 'admin']), async (req, res) => {
    try {
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // === Category Routes ===

  app.get(api.categories.list.path, async (req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  // === Order Routes ===

  app.post(api.orders.create.path, authorize(['customer']), async (req: any, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      
      // Calculate total (simplified: in a real app, fetch prices from DB to avoid client spoofing)
      let total = 0;
      const itemsWithPrice = [];
      
      for (const item of input.items) {
        const product = await storage.getProduct(item.productId);
        if (!product) throw new Error(`Product ${item.productId} not found`);
        const price = Number(product.price);
        total += price * item.quantity;
        itemsWithPrice.push({ ...item, price: price.toString() });
      }

      const order = await storage.createOrder(
        { userId: req.user.id, total: total.toString() },
        itemsWithPrice
      );
      
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.orders.list.path, authorize(), async (req: any, res) => {
    const orders = await storage.getOrders(req.user.id);
    res.json(orders);
  });

  // Payments API
  app.post("/api/create-checkout-session", authorize(), async (req, res) => {
    // In a real app, we'd use Stripe here. For now, we stub it.
    res.json({ url: "/payment-success" });
  });

  // === SEED DATA ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingCategories = await storage.getCategories();
  if (existingCategories.length > 0) return;

  console.log("Seeding database...");

  // Categories
  const cats = [
    { name: "Electronics", slug: "electronics", imageUrl: "https://placehold.co/100x100?text=Electronics" },
    { name: "Fashion", slug: "fashion", imageUrl: "https://placehold.co/100x100?text=Fashion" },
    { name: "Home & Kitchen", slug: "home-kitchen", imageUrl: "https://placehold.co/100x100?text=Home" },
    { name: "Books", slug: "books", imageUrl: "https://placehold.co/100x100?text=Books" },
  ];

  const createdCats = [];
  for (const c of cats) {
    createdCats.push(await storage.createCategory(c));
  }

  // Users
  const password = await hashPassword("password123");
  
  // Create multiple merchant accounts
  const techSeller = await storage.createUser({
    username: "tech_store",
    password,
    role: "seller",
    name: "Tech Solutions Inc",
    email: "tech@example.com"
  });

  const fashionSeller = await storage.createUser({
    username: "fashion_hub",
    password,
    role: "seller",
    name: "Fashion Hub",
    email: "fashion@example.com"
  });

  const genericSeller = await storage.createUser({
    username: "seller",
    password,
    role: "seller",
    name: "Best Seller Inc",
    email: "seller@example.com"
  });

  const customer = await storage.createUser({
    username: "customer",
    password,
    role: "customer",
    name: "John Doe",
    email: "john@example.com"
  });

  // Products for Tech Solutions
  const techProducts = [
    {
      title: "Smartphone Pro Max",
      description: "Latest flagship smartphone with amazing camera.",
      price: "999.99",
      originalPrice: "1099.99",
      categoryId: createdCats[0].id,
      sellerId: techSeller.id,
      images: ["https://placehold.co/600x400?text=Phone+Front", "https://placehold.co/600x400?text=Phone+Back"],
      stock: 50,
      rating: "4.5",
      reviewCount: 120,
      isDeal: true,
    },
    {
      title: "Wireless Headphones",
      description: "Noise cancelling headphones with 30h battery life.",
      price: "199.99",
      categoryId: createdCats[0].id,
      sellerId: techSeller.id,
      images: ["https://placehold.co/600x400?text=Headphones"],
      stock: 100,
      rating: "4.2",
      reviewCount: 45,
    }
  ];

  // Products for Fashion Hub
  const fashionProducts = [
    {
      title: "Premium Cotton T-Shirt",
      description: "100% Cotton, high quality fabric.",
      price: "24.99",
      categoryId: createdCats[1].id,
      sellerId: fashionSeller.id,
      images: ["https://placehold.co/600x400?text=Premium+T-Shirt"],
      stock: 150,
      rating: "4.4",
      reviewCount: 28,
    },
    {
      title: "Designer Jeans",
      description: "Slim fit designer denim.",
      price: "89.99",
      originalPrice: "120.00",
      categoryId: createdCats[1].id,
      sellerId: fashionSeller.id,
      images: ["https://placehold.co/600x400?text=Designer+Jeans"],
      stock: 45,
      rating: "4.6",
      reviewCount: 12,
      isDeal: true,
    }
  ];

  // Products for Generic Seller
  const genericProducts = [
    {
      title: "Coffee Maker",
      description: "Automatic drip coffee maker.",
      price: "49.99",
      originalPrice: "69.99",
      categoryId: createdCats[2].id,
      sellerId: genericSeller.id,
      images: ["https://placehold.co/600x400?text=Coffee+Maker"],
      stock: 30,
      rating: "4.8",
      reviewCount: 89,
      isDeal: true,
    },
    {
      title: "Mystery Thriller Book",
      description: "A gripping bestseller.",
      price: "14.99",
      categoryId: createdCats[3].id,
      sellerId: genericSeller.id,
      images: ["https://placehold.co/600x400?text=Thriller+Book"],
      stock: 500,
      rating: "4.7",
      reviewCount: 230,
    }
  ];

  for (const p of [...techProducts, ...fashionProducts, ...genericProducts]) {
    await storage.createProduct(p);
  }

  console.log("Database seeded successfully with multiple merchants.");
}
