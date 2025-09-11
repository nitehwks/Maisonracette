import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  setupAuth, 
  isAuthenticated, 
  requireAdmin, 
  requireContentProvider, 
  requireUser 
} from "./replitAuth";
import { 
  insertProductSchema, 
  insertBlogPostSchema, 
  insertCartItemSchema,
  insertSellerApplicationSchema,
  insertNewsletterSubscriberSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication middleware
  await setupAuth(app);

  // Authentication routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const user = (req as any).userData; // User data is already loaded by isAuthenticated middleware
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Admin routes for user management
  app.get('/api/admin/users', isAuthenticated, requireAdmin, async (req, res) => {
    console.log("Admin route hit - this should appear in logs");
    try {
      // TODO: Implement user management endpoints for admin
      res.status(501).json({ message: "User management not yet implemented" });
    } catch (error) {
      console.error("Error in admin route:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  
  // Simple test route for debugging
  app.get('/api/test', (req, res) => {
    console.log("Test route hit - checking if routes work at all");
    res.json({ message: "Test route working", timestamp: new Date().toISOString() });
  });

  // Get session ID for cart operations
  const getSessionId = (req: any) => {
    if (!req.session.id) {
      req.session.id = Math.random().toString(36).substring(2);
    }
    return req.session.id;
  };

  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const { category, seller, search, featured, racette } = req.query;
      
      let products: any[] = [];
      if (featured === "true") {
        products = await storage.getFeaturedProducts();
      } else if (racette === "true") {
        products = await storage.getRacetteProducts();
      } else if (category) {
        const categoryObj = await storage.getCategoryBySlug(category as string);
        if (categoryObj) {
          products = await storage.getProductsByCategory(categoryObj.id);
        } else {
          products = [];
        }
      } else if (seller) {
        products = await storage.getProductsBySeller(seller as string);
      } else if (search) {
        products = await storage.searchProducts(search as string);
      } else {
        products = await storage.getProducts();
      }
      
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Sellers
  app.get("/api/sellers", async (req, res) => {
    try {
      const sellers = await storage.getApprovedSellers();
      res.json(sellers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sellers" });
    }
  });

  app.get("/api/sellers/:id", async (req, res) => {
    try {
      const seller = await storage.getSeller(req.params.id);
      if (!seller) {
        return res.status(404).json({ message: "Seller not found" });
      }
      res.json(seller);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch seller" });
    }
  });

  // Blog posts
  app.get("/api/blog", async (req, res) => {
    try {
      const { category } = req.query;
      
      let posts;
      if (category) {
        posts = await storage.getBlogPostsByCategory(category as string);
      } else {
        posts = await storage.getPublishedBlogPosts();
      }
      
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  app.get("/api/blog/:slug", async (req, res) => {
    try {
      const post = await storage.getBlogPostBySlug(req.params.slug);
      if (!post || !post.published) {
        return res.status(404).json({ message: "Blog post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch blog post" });
    }
  });

  // Cart - Session-based for anonymous users, but can be enhanced with user auth
  app.get("/api/cart", async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const items = await storage.getCartItems(sessionId);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cart items" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const validation = insertCartItemSchema.safeParse({
        ...req.body,
        sessionId
      });
      
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid cart item data" });
      }

      const item = await storage.addToCart(validation.data);
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to add item to cart" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      if (typeof quantity !== "number" || quantity < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }

      const item = await storage.updateCartItem(req.params.id, quantity);
      if (!item) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      const success = await storage.removeFromCart(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove cart item" });
    }
  });
  
  // Admin: Manage seller applications
  app.get("/api/admin/applications", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const applications = await storage.getSellerApplications();
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });
  
  app.put("/api/admin/applications/:id", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const application = await storage.updateSellerApplicationStatus(req.params.id, status);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Failed to update application" });
    }
  });
  
  // Content Provider: Create and manage blog posts
  app.post("/api/admin/blog", isAuthenticated, requireContentProvider, async (req, res) => {
    try {
      const validation = insertBlogPostSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid blog post data" });
      }

      const post = await storage.createBlogPost(validation.data);
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Failed to create blog post" });
    }
  });
  
  // Content Provider: Manage products (for approved sellers linked to user accounts)
  app.post("/api/seller/products", isAuthenticated, requireContentProvider, async (req, res) => {
    try {
      const userData = (req as any).userData;
      
      // Check if user has an approved seller account
      const seller = await storage.getSellerByEmail(userData.email);
      if (!seller || seller.status !== 'approved') {
        return res.status(403).json({ message: "Approved seller account required" });
      }
      
      const validation = insertProductSchema.safeParse({
        ...req.body,
        sellerId: seller.id
      });
      
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid product data" });
      }

      const product = await storage.createProduct(validation.data);
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Seller applications
  app.post("/api/apply", async (req, res) => {
    try {
      const validation = insertSellerApplicationSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid application data" });
      }

      const application = await storage.createSellerApplication(validation.data);
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Failed to submit application" });
    }
  });

  // Newsletter - Public endpoint
  app.post("/api/newsletter", async (req, res) => {
    try {
      const validation = insertNewsletterSubscriberSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid subscription data" });
      }

      const subscriber = await storage.subscribeToNewsletter(validation.data);
      res.json(subscriber);
    } catch (error) {
      res.status(500).json({ message: "Failed to subscribe to newsletter" });
    }
  });
  
  // Admin: Newsletter management
  app.get("/api/admin/newsletter", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const subscribers = await storage.getNewsletterSubscribers();
      res.json(subscribers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch newsletter subscribers" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
