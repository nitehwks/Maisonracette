import { 
  type User, type InsertUser, type UpsertUser,
  type Seller, type InsertSeller,
  type Category, type InsertCategory,
  type Product, type InsertProduct, type ProductWithSeller,
  type BlogPost, type InsertBlogPost,
  type CartItem, type InsertCartItem, type CartItemWithProduct,
  type SellerApplication, type InsertSellerApplication,
  type NewsletterSubscriber, type InsertNewsletterSubscriber,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type PlatformFee, type InsertPlatformFee,
  type CryptoPaymentNotification, type InsertCryptoPaymentNotification,
  type StoreSubscription, type InsertStoreSubscription, type StoreSubscriptionWithSeller,
  type Image, type InsertImage
} from "@shared/schema";
import { eq, like, and, desc } from "drizzle-orm";
import { db } from "./db";
import { 
  users, sellers, categories, products, blogPosts, cartItems, sellerApplications, newsletterSubscribers,
  orders, orderItems, platformFees, cryptoPaymentNotifications, storeSubscriptions, images
} from "@shared/schema";

export interface IStorage {
  // Users (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getUserByUsername(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Sellers
  getSeller(id: string): Promise<Seller | undefined>;
  getSellerByEmail(email: string): Promise<Seller | undefined>;
  getSellers(): Promise<Seller[]>;
  getApprovedSellers(): Promise<Seller[]>;
  createSeller(seller: InsertSeller): Promise<Seller>;
  updateSeller(id: string, updates: Partial<Seller>): Promise<Seller | undefined>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Products
  getProducts(): Promise<ProductWithSeller[]>;
  getProduct(id: string): Promise<ProductWithSeller | undefined>;
  getProductsBySeller(sellerId: string): Promise<ProductWithSeller[]>;
  getProductsByCategory(categoryId: string): Promise<ProductWithSeller[]>;
  getRacetteProducts(): Promise<ProductWithSeller[]>;
  getFeaturedProducts(): Promise<ProductWithSeller[]>;
  searchProducts(query: string): Promise<ProductWithSeller[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // Blog Posts
  getBlogPosts(): Promise<BlogPost[]>;
  getPublishedBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: string): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  getBlogPostsByCategory(category: string): Promise<BlogPost[]>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;

  // Cart
  getCartItems(sessionId: string): Promise<CartItemWithProduct[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(id: string): Promise<boolean>;
  clearCart(sessionId: string): Promise<boolean>;

  // Seller Applications
  getSellerApplications(): Promise<SellerApplication[]>;
  getSellerApplication(id: string): Promise<SellerApplication | undefined>;
  createSellerApplication(application: InsertSellerApplication): Promise<SellerApplication>;
  updateSellerApplicationStatus(id: string, status: string): Promise<SellerApplication | undefined>;

  // Newsletter
  subscribeToNewsletter(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber>;
  getNewsletterSubscribers(): Promise<NewsletterSubscriber[]>;

  // Orders and Payments
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined>;
  createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]>;
  
  // Platform Fees
  createPlatformFee(fee: InsertPlatformFee): Promise<PlatformFee>;
  getAllPlatformFees(): Promise<PlatformFee[]>;
  updatePlatformFeeByOrderId(orderId: string, updates: Partial<PlatformFee>): Promise<PlatformFee | undefined>;
  
  // Crypto payment notifications
  getCryptoPaymentNotification(paymentId: string): Promise<CryptoPaymentNotification | null>;
  createCryptoPaymentNotification(notification: InsertCryptoPaymentNotification): Promise<CryptoPaymentNotification>;
  updateCryptoPaymentNotificationStatus(
    paymentId: string,
    status: string,
    updates: Partial<InsertCryptoPaymentNotification>
  ): Promise<void>;
  
  // Store subscriptions
  getStoreSubscription(sellerId: string): Promise<StoreSubscription | null>;
  createStoreSubscription(subscription: InsertStoreSubscription): Promise<StoreSubscription>;
  updateStoreSubscriptionStatus(subscriptionId: string, updates: Partial<InsertStoreSubscription>): Promise<void>;
  getStoreSubscriptionById(subscriptionId: string): Promise<StoreSubscription | null>;
  getAllStoreSubscriptionsWithSellers(): Promise<StoreSubscriptionWithSeller[]>;

  // Image management
  createImage(image: InsertImage): Promise<Image>;
  getImagesByUserId(userId: string): Promise<Image[]>;
  getImageById(id: string): Promise<Image | null>;
  deleteImage(id: string): Promise<void>;
}

// Database Storage implementation for authentication and persistence
export class DatabaseStorage implements IStorage {
  constructor() {
    this.seedData();
  }

  private async seedData() {
    // Check if data already exists
    const existingCategories = await db.select().from(categories).limit(1);
    if (existingCategories.length > 0) return;

    // Create default categories
    const categoryData = [
      {
        name: "Art & Prints",
        slug: "art-prints",
        description: "Beautiful handmade art and prints",
        icon: "fas fa-palette"
      },
      {
        name: "Journals & Books",
        slug: "journals-books", 
        description: "Faith journals and inspirational books",
        icon: "fas fa-book"
      },
      {
        name: "Digital Downloads",
        slug: "digital-downloads",
        description: "Digital art and printables",
        icon: "fas fa-download"
      },
      {
        name: "Faith & Reflection",
        slug: "faith-reflection",
        description: "Items for spiritual growth and reflection",
        icon: "fas fa-cross"
      }
    ];

    await db.insert(categories).values(categoryData);
    
    const insertedCategories = await db.select().from(categories);
    const artCategory = insertedCategories.find(c => c.slug === "art-prints");
    const journalsCategory = insertedCategories.find(c => c.slug === "journals-books");

    // Create sample sellers
    const sellerData: InsertSeller[] = [
      {
        userId: null,
        name: "Maison Racette",
        email: "hello@maisonracette.com",
        bio: "The heart of our creative house. Original works from the Racette family, crafted with love and faith.",
        profileImage: "https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&w=400&h=400&fit=crop",
        bannerImage: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&w=1200&h=400&fit=crop",
        socialLinks: { instagram: "@maisonracette", facebook: "maisonracette" } as Record<string, string>,
        status: "approved"
      },
      {
        userId: null,
        name: "Sarah Chen", 
        email: "sarah@example.com",
        bio: "Watercolor artist creating peaceful scenes that speak to the soul and bring tranquility to everyday moments.",
        profileImage: "https://images.unsplash.com/photo-1568992687947-868a62a9f521?ixlib=rb-4.0.3&w=400&h=400&fit=crop",
        bannerImage: "https://images.unsplash.com/photo-1493612276216-ee3925520721?ixlib=rb-4.0.3&w=1200&h=400&fit=crop",
        socialLinks: { instagram: "@sarahchenart" } as Record<string, string>,
        status: "approved"
      },
      {
        userId: null,
        name: "Alex Rivera",
        email: "alex@example.com", 
        bio: "Digital artist exploring sacred geometry and spiritual symbolism through modern digital mediums.",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&w=400&h=400&fit=crop",
        bannerImage: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&w=1200&h=400&fit=crop",
        socialLinks: { website: "alexrivera.art" } as Record<string, string>,
        status: "approved"
      }
    ];

    await db.insert(sellers).values(sellerData);
    
    const insertedSellers = await db.select().from(sellers);
    const maisonSeller = insertedSellers.find(s => s.name === "Maison Racette");
    const sarahSeller = insertedSellers.find(s => s.name === "Sarah Chen");

    if (maisonSeller && sarahSeller && journalsCategory && artCategory) {
      // Create sample products
      const productData = [
        {
          sellerId: maisonSeller.id,
          categoryId: journalsCategory.id,
          title: "Faith Journey Journal",
          description: "A beautifully crafted leather-bound journal for documenting your spiritual journey. Features guided prompts and scripture verses.",
          price: "28.00",
          images: ["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&w=600&h=600&fit=crop"],
          isDigital: false,
          isRacetteCollection: true,
          inStock: true,
          featured: true
        },
        {
          sellerId: sarahSeller.id,
          categoryId: artCategory.id,
          title: "Serenity Watercolor Print",
          description: "Peaceful watercolor landscape bringing tranquility to any space. Professionally printed on high-quality paper.",
          price: "45.00",
          images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&w=600&h=600&fit=crop"],
          isDigital: false,
          isRacetteCollection: false,
          inStock: true,
          featured: true
        }
      ];

      await db.insert(products).values(productData);
    }

    // Create sample blog posts
    const blogData = [
      {
        title: "Finding Faith in Creativity",
        slug: "finding-faith-in-creativity",
        excerpt: "Exploring how our creative gifts can be expressions of faith and worship.",
        content: "In the quiet moments of creation, we often find ourselves closest to the Divine. Whether wielding a brush, crafting with our hands, or writing from the heart, creativity becomes a form of prayer...",
        image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&w=800&h=400&fit=crop",
        category: "faith",
        author: "Rachel Racette",
        published: true
      }
    ];

    await db.insert(blogPosts).values(blogData);
  }

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email, // Use email as conflict target since email is unique and used for authentication
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUserByUsername(email: string): Promise<User | undefined> {
    // Updated to use email since username is no longer used
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    return allUsers;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Seller operations
  async getSeller(id: string): Promise<Seller | undefined> {
    const [seller] = await db.select().from(sellers).where(eq(sellers.id, id));
    return seller;
  }

  async getSellerByEmail(email: string): Promise<Seller | undefined> {
    const [seller] = await db.select().from(sellers).where(eq(sellers.email, email));
    return seller;
  }

  async getSellers(): Promise<Seller[]> {
    return await db.select().from(sellers).orderBy(desc(sellers.createdAt));
  }

  async getApprovedSellers(): Promise<Seller[]> {
    return await db.select().from(sellers)
      .where(eq(sellers.status, "approved"))
      .orderBy(desc(sellers.createdAt));
  }

  async createSeller(insertSeller: InsertSeller): Promise<Seller> {
    const [seller] = await db
      .insert(sellers)
      .values(insertSeller)
      .returning();
    return seller;
  }

  async updateSeller(id: string, updates: Partial<Seller>): Promise<Seller | undefined> {
    const [seller] = await db
      .update(sellers)
      .set(updates)
      .where(eq(sellers.id, id))
      .returning();
    return seller;
  }

  // Category operations  
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  // Product operations
  async getProducts(): Promise<ProductWithSeller[]> {
    const result = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .orderBy(desc(products.createdAt));
    
    return result.map(item => ({
      ...item,
      seller: item.seller?.id ? item.seller : null
    }));
  }

  async getProduct(id: string): Promise<ProductWithSeller | undefined> {
    const [result] = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(eq(products.id, id));
    
    if (!result) return undefined;
    
    return {
      ...result,
      seller: result.seller?.id ? result.seller : null
    };
  }

  async getProductsBySeller(sellerId: string): Promise<ProductWithSeller[]> {
    const result = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(eq(products.sellerId, sellerId))
      .orderBy(desc(products.createdAt));
    
    return result.map(item => ({
      ...item,
      seller: item.seller?.id ? item.seller : null
    }));
  }

  async getProductsByCategory(categoryId: string): Promise<ProductWithSeller[]> {
    const result = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(eq(products.categoryId, categoryId))
      .orderBy(desc(products.createdAt));
    
    return result.map(item => ({
      ...item,
      seller: item.seller?.id ? item.seller : null
    }));
  }

  async getRacetteProducts(): Promise<ProductWithSeller[]> {
    const result = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(eq(products.isRacetteCollection, true))
      .orderBy(desc(products.createdAt));
    
    return result.map(item => ({
      ...item,
      seller: item.seller?.id ? item.seller : null
    }));
  }

  async getFeaturedProducts(): Promise<ProductWithSeller[]> {
    const result = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(eq(products.featured, true))
      .orderBy(desc(products.createdAt));
    
    return result.map(item => ({
      ...item,
      seller: item.seller?.id ? item.seller : null
    }));
  }

  async searchProducts(query: string): Promise<ProductWithSeller[]> {
    const result = await db
      .select({
        id: products.id,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        images: products.images,
        isDigital: products.isDigital,
        isRacetteCollection: products.isRacetteCollection,
        inStock: products.inStock,
        featured: products.featured,
        createdAt: products.createdAt,
        seller: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          salesCount: sellers.salesCount,
          totalEarnings: sellers.totalEarnings,
          createdAt: sellers.createdAt,
        }
      })
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(like(products.title, `%${query}%`))
      .orderBy(desc(products.createdAt));
    
    return result.map(item => ({
      ...item,
      seller: item.seller?.id ? item.seller : null
    }));
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values(insertProduct as any)
      .returning();
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const [product] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const [deletedProduct] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();
    return !!deletedProduct;
  }

  // Blog operations
  async getBlogPosts(): Promise<BlogPost[]> {
    return await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  }

  async getPublishedBlogPosts(): Promise<BlogPost[]> {
    return await db.select().from(blogPosts)
      .where(eq(blogPosts.published, true))
      .orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post;
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug));
    return post;
  }

  async getBlogPostsByCategory(category: string): Promise<BlogPost[]> {
    return await db.select().from(blogPosts)
      .where(and(eq(blogPosts.category, category), eq(blogPosts.published, true)))
      .orderBy(desc(blogPosts.createdAt));
  }

  async createBlogPost(insertPost: InsertBlogPost): Promise<BlogPost> {
    const [post] = await db
      .insert(blogPosts)
      .values(insertPost)
      .returning();
    return post;
  }

  // Cart operations
  async getCartItems(sessionId: string): Promise<CartItemWithProduct[]> {
    const result = await db
      .select({
        id: cartItems.id,
        sessionId: cartItems.sessionId,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        createdAt: cartItems.createdAt,
        productData: {
          id: products.id,
          sellerId: products.sellerId,
          categoryId: products.categoryId,
          title: products.title,
          description: products.description,
          price: products.price,
          images: products.images,
          isDigital: products.isDigital,
          isRacetteCollection: products.isRacetteCollection,
          inStock: products.inStock,
          featured: products.featured,
          createdAt: products.createdAt,
        },
        sellerData: {
          id: sellers.id,
          userId: sellers.userId,
          name: sellers.name,
          email: sellers.email,
          bio: sellers.bio,
          profileImage: sellers.profileImage,
          bannerImage: sellers.bannerImage,
          socialLinks: sellers.socialLinks,
          status: sellers.status,
          createdAt: sellers.createdAt,
        }
      })
      .from(cartItems)
      .leftJoin(products, eq(cartItems.productId, products.id))
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .where(eq(cartItems.sessionId, sessionId));
    
    return result
      .filter(item => item.productData?.id)
      .map(item => ({
        id: item.id,
        sessionId: item.sessionId,
        productId: item.productId,
        quantity: item.quantity,
        createdAt: item.createdAt,
        product: {
          ...item.productData,
          seller: item.sellerData?.id ? item.sellerData : null
        }
      })) as CartItemWithProduct[];
  }

  async addToCart(insertItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.sessionId, insertItem.sessionId),
          eq(cartItems.productId, insertItem.productId || "")
        )
      );

    if (existingItem) {
      const [updatedItem] = await db
        .update(cartItems)
        .set({ quantity: existingItem.quantity + (insertItem.quantity || 1) })
        .where(eq(cartItems.id, existingItem.id))
        .returning();
      return updatedItem;
    }

    const [item] = await db
      .insert(cartItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const [item] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return item;
  }

  async removeFromCart(id: string): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async clearCart(sessionId: string): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
    return (result.rowCount ?? 0) >= 0;
  }

  // Seller Application operations
  async getSellerApplications(): Promise<SellerApplication[]> {
    return await db.select().from(sellerApplications).orderBy(desc(sellerApplications.createdAt));
  }

  async getSellerApplication(id: string): Promise<SellerApplication | undefined> {
    const [application] = await db.select().from(sellerApplications).where(eq(sellerApplications.id, id));
    return application;
  }

  async createSellerApplication(insertApplication: InsertSellerApplication): Promise<SellerApplication> {
    const [application] = await db
      .insert(sellerApplications)
      .values(insertApplication as any)
      .returning();
    return application;
  }

  async updateSellerApplicationStatus(id: string, status: string): Promise<SellerApplication | undefined> {
    const [application] = await db
      .update(sellerApplications)
      .set({ status })
      .where(eq(sellerApplications.id, id))
      .returning();
    return application;
  }

  // Newsletter operations
  async subscribeToNewsletter(insertSubscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    const [subscriber] = await db
      .insert(newsletterSubscribers)
      .values(insertSubscriber)
      .onConflictDoUpdate({
        target: newsletterSubscribers.email,
        set: { subscribed: true }
      })
      .returning();
    return subscriber;
  }

  async getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    return await db.select().from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.subscribed, true))
      .orderBy(desc(newsletterSubscribers.createdAt));
  }

  // Order operations
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]> {
    return await db
      .insert(orderItems)
      .values(items)
      .returning();
  }

  // Platform fee operations
  async createPlatformFee(insertFee: InsertPlatformFee): Promise<PlatformFee> {
    const [fee] = await db
      .insert(platformFees)
      .values(insertFee)
      .returning();
    return fee;
  }

  async getAllPlatformFees(): Promise<PlatformFee[]> {
    return await db.select().from(platformFees).orderBy(desc(platformFees.createdAt));
  }

  async updatePlatformFeeByOrderId(orderId: string, updates: Partial<PlatformFee>): Promise<PlatformFee | undefined> {
    const [fee] = await db
      .update(platformFees)
      .set(updates)
      .where(eq(platformFees.orderId, orderId))
      .returning();
    return fee;
  }

  // Crypto payment notification operations
  async createCryptoPaymentNotification(insertNotification: InsertCryptoPaymentNotification): Promise<CryptoPaymentNotification> {
    const [notification] = await db
      .insert(cryptoPaymentNotifications)
      .values(insertNotification)
      .returning();
    return notification;
  }

  async getCryptoPaymentNotificationByPaymentId(paymentId: string): Promise<CryptoPaymentNotification | undefined> {
    const [notification] = await db
      .select()
      .from(cryptoPaymentNotifications)
      .where(eq(cryptoPaymentNotifications.paymentId, paymentId));
    return notification;
  }

  async getCryptoPaymentNotificationsByOrderId(orderId: string): Promise<CryptoPaymentNotification[]> {
    return await db
      .select()
      .from(cryptoPaymentNotifications)
      .where(eq(cryptoPaymentNotifications.orderId, orderId))
      .orderBy(desc(cryptoPaymentNotifications.createdAt));
  }

  async getCryptoPaymentNotification(paymentId: string): Promise<CryptoPaymentNotification | null> {
    const [notification] = await db
      .select()
      .from(cryptoPaymentNotifications)
      .where(eq(cryptoPaymentNotifications.paymentId, paymentId));
    return notification || null;
  }

  async updateCryptoPaymentNotificationStatus(
    paymentId: string,
    status: string,
    updates: Partial<InsertCryptoPaymentNotification>
  ): Promise<void> {
    await db
      .update(cryptoPaymentNotifications)
      .set({ ...updates, paymentStatus: status, updatedAt: new Date() })
      .where(eq(cryptoPaymentNotifications.paymentId, paymentId));
  }

  // Store subscription operations
  async getStoreSubscription(sellerId: string): Promise<StoreSubscription | null> {
    const [subscription] = await db
      .select()
      .from(storeSubscriptions)
      .where(eq(storeSubscriptions.sellerId, sellerId));
    return subscription || null;
  }

  async createStoreSubscription(insertSubscription: InsertStoreSubscription): Promise<StoreSubscription> {
    const [subscription] = await db
      .insert(storeSubscriptions)
      .values(insertSubscription)
      .returning();
    return subscription;
  }

  async updateStoreSubscriptionStatus(subscriptionId: string, updates: Partial<InsertStoreSubscription>): Promise<void> {
    await db
      .update(storeSubscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(storeSubscriptions.id, subscriptionId));
  }

  async getStoreSubscriptionById(subscriptionId: string): Promise<StoreSubscription | null> {
    const [subscription] = await db
      .select()
      .from(storeSubscriptions)
      .where(eq(storeSubscriptions.id, subscriptionId));
    return subscription || null;
  }

  async getAllStoreSubscriptionsWithSellers(): Promise<StoreSubscriptionWithSeller[]> {
    return await db
      .select({
        id: storeSubscriptions.id,
        sellerId: storeSubscriptions.sellerId,
        stripeCustomerId: storeSubscriptions.stripeCustomerId,
        stripeSubscriptionId: storeSubscriptions.stripeSubscriptionId,
        subscriptionStatus: storeSubscriptions.subscriptionStatus,
        currentPeriodStart: storeSubscriptions.currentPeriodStart,
        currentPeriodEnd: storeSubscriptions.currentPeriodEnd,
        trialEnd: storeSubscriptions.trialEnd,
        cancelAtPeriodEnd: storeSubscriptions.cancelAtPeriodEnd,
        monthlyAmount: storeSubscriptions.monthlyAmount,
        totalPaid: storeSubscriptions.totalPaid,
        createdAt: storeSubscriptions.createdAt,
        seller: {
          id: sellers.id,
          name: sellers.name,
          email: sellers.email,
          status: sellers.status
        }
      })
      .from(storeSubscriptions)
      .innerJoin(sellers, eq(storeSubscriptions.sellerId, sellers.id))
      .orderBy(desc(storeSubscriptions.createdAt));
  }

  // Image management implementations
  async createImage(image: InsertImage): Promise<Image> {
    const [createdImage] = await db.insert(images).values(image).returning();
    return createdImage;
  }

  async getImagesByUserId(userId: string): Promise<Image[]> {
    return await db
      .select()
      .from(images)
      .where(eq(images.userId, userId))
      .orderBy(desc(images.createdAt));
  }

  async getImageById(id: string): Promise<Image | null> {
    const [image] = await db
      .select()
      .from(images)
      .where(eq(images.id, id));
    return image || null;
  }

  async deleteImage(id: string): Promise<void> {
    await db.delete(images).where(eq(images.id, id));
  }
}

export const storage = new DatabaseStorage();