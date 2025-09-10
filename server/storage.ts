import { 
  type User, type InsertUser,
  type Seller, type InsertSeller,
  type Category, type InsertCategory,
  type Product, type InsertProduct, type ProductWithSeller,
  type BlogPost, type InsertBlogPost,
  type CartItem, type InsertCartItem, type CartItemWithProduct,
  type SellerApplication, type InsertSellerApplication,
  type NewsletterSubscriber, type InsertNewsletterSubscriber
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private sellers: Map<string, Seller> = new Map();
  private categories: Map<string, Category> = new Map();
  private products: Map<string, Product> = new Map();
  private blogPosts: Map<string, BlogPost> = new Map();
  private cartItems: Map<string, CartItem> = new Map();
  private sellerApplications: Map<string, SellerApplication> = new Map();
  private newsletterSubscribers: Map<string, NewsletterSubscriber> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create default categories
    const artCategory: Category = {
      id: randomUUID(),
      name: "Art & Prints",
      slug: "art-prints",
      description: "Beautiful handmade art and prints",
      icon: "fas fa-palette"
    };
    
    const journalsCategory: Category = {
      id: randomUUID(),
      name: "Journals & Books",
      slug: "journals-books", 
      description: "Faith journals and inspirational books",
      icon: "fas fa-book"
    };

    const digitalCategory: Category = {
      id: randomUUID(),
      name: "Digital Downloads",
      slug: "digital-downloads",
      description: "Digital art and printables",
      icon: "fas fa-download"
    };

    const faithCategory: Category = {
      id: randomUUID(),
      name: "Faith & Reflection",
      slug: "faith-reflection",
      description: "Items for spiritual growth and reflection",
      icon: "fas fa-cross"
    };

    [artCategory, journalsCategory, digitalCategory, faithCategory].forEach(cat => {
      this.categories.set(cat.id, cat);
    });

    // Create Maison Racette seller
    const maisonSeller: Seller = {
      id: randomUUID(),
      name: "Maison Racette",
      email: "hello@maisonracette.com",
      bio: "The heart of our creative house. Original works from the Racette family, crafted with love and faith.",
      profileImage: "https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&w=400&h=400&fit=crop",
      bannerImage: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&w=1200&h=400&fit=crop",
      socialLinks: { instagram: "@maisonracette", facebook: "maisonracette" },
      status: "approved",
      createdAt: new Date()
    };

    // Create sample sellers
    const sarahSeller: Seller = {
      id: randomUUID(),
      name: "Sarah Chen",
      email: "sarah@example.com",
      bio: "Watercolor artist creating peaceful scenes that speak to the soul and bring tranquility to everyday moments.",
      profileImage: "https://images.unsplash.com/photo-1568992687947-868a62a9f521?ixlib=rb-4.0.3&w=400&h=400&fit=crop",
      bannerImage: "https://images.unsplash.com/photo-1493612276216-ee3925520721?ixlib=rb-4.0.3&w=1200&h=400&fit=crop", 
      socialLinks: { instagram: "@sarahchenart" },
      status: "approved",
      createdAt: new Date()
    };

    const alexSeller: Seller = {
      id: randomUUID(), 
      name: "Alex Rivera",
      email: "alex@example.com",
      bio: "Digital artist exploring sacred geometry and spiritual symbolism through modern digital mediums.",
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&w=400&h=400&fit=crop",
      bannerImage: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&w=1200&h=400&fit=crop",
      socialLinks: { website: "alexrivera.art" },
      status: "approved", 
      createdAt: new Date()
    };

    [maisonSeller, sarahSeller, alexSeller].forEach(seller => {
      this.sellers.set(seller.id, seller);
    });

    // Create sample products
    const products: Product[] = [
      {
        id: randomUUID(),
        sellerId: maisonSeller.id,
        categoryId: journalsCategory.id,
        title: "Faith Journey Journal",
        description: "A beautifully crafted leather-bound journal for documenting your spiritual journey. Features guided prompts and scripture verses.",
        price: "28.00",
        images: ["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&w=600&h=600&fit=crop"],
        isDigital: false,
        isRacetteCollection: true,
        inStock: true,
        featured: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        sellerId: maisonSeller.id,
        categoryId: journalsCategory.id,
        title: "Family Recipe Collection",
        description: "A curated collection of beloved family recipes passed down through generations, with stories and memories included.",
        price: "42.00",
        images: ["https://pixabay.com/get/g4d9aa8656219b109f49c8643100696eeda53b124af4f3d1713f608e18b7f86495eccaa51913e3971f81de2baf281fc0b43b31721c4a14b908747f00291869a8d_1280.jpg"],
        isDigital: false,
        isRacetteCollection: true,
        inStock: true,
        featured: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        sellerId: sarahSeller.id,
        categoryId: artCategory.id,
        title: "Mountain Sunrise - Watercolor Print",
        description: "A peaceful watercolor painting capturing the serenity of sunrise over mountain peaks. Perfect for meditation spaces.",
        price: "35.00",
        images: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&w=600&h=600&fit=crop"],
        isDigital: false,
        isRacetteCollection: false,
        inStock: true,
        featured: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        sellerId: alexSeller.id,
        categoryId: digitalCategory.id,
        title: "Sacred Geometry - Digital Art",
        description: "A stunning digital artwork exploring sacred geometric patterns and spiritual symbolism. High-resolution download included.",
        price: "15.00",
        images: ["https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&w=600&h=600&fit=crop"],
        isDigital: true,
        isRacetteCollection: false,
        inStock: true,
        featured: false,
        createdAt: new Date()
      }
    ];

    products.forEach(product => {
      this.products.set(product.id, product);
    });

    // Create sample blog posts
    const blogPosts: BlogPost[] = [
      {
        id: randomUUID(),
        title: "Finding Creativity in Scripture",
        slug: "finding-creativity-in-scripture",
        excerpt: "How God's word inspires our artistic journey and fills our creative wells with purpose and meaning...",
        content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&w=600&h=400&fit=crop",
        category: "faith",
        author: "Maison Racette",
        published: true,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        id: randomUUID(),
        title: "Meet Emma: Calligraphy with Purpose",
        slug: "meet-emma-calligraphy-with-purpose", 
        excerpt: "Emma's journey from corporate life to creating hand-lettered scriptures that bring hope to thousands...",
        content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
        image: "https://images.unsplash.com/photo-1493612276216-ee3925520721?ixlib=rb-4.0.3&w=600&h=400&fit=crop",
        category: "creator-story",
        author: "Maison Racette",
        published: true,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        id: randomUUID(),
        title: "The Art of Faithful Journaling",
        slug: "the-art-of-faithful-journaling",
        excerpt: "Practical tips for creating a journaling practice that deepens your faith and sparks creativity...",
        content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
        image: "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?ixlib=rb-4.0.3&w=600&h=400&fit=crop",
        category: "tutorial",
        author: "Maison Racette",
        published: true,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    ];

    blogPosts.forEach(post => {
      this.blogPosts.set(post.id, post);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Seller methods
  async getSeller(id: string): Promise<Seller | undefined> {
    return this.sellers.get(id);
  }

  async getSellerByEmail(email: string): Promise<Seller | undefined> {
    return Array.from(this.sellers.values()).find(seller => seller.email === email);
  }

  async getSellers(): Promise<Seller[]> {
    return Array.from(this.sellers.values());
  }

  async getApprovedSellers(): Promise<Seller[]> {
    return Array.from(this.sellers.values()).filter(seller => seller.status === "approved");
  }

  async createSeller(insertSeller: InsertSeller): Promise<Seller> {
    const id = randomUUID();
    const seller: Seller = { 
      ...insertSeller, 
      id, 
      createdAt: new Date(),
      status: insertSeller.status || "pending",
      bio: insertSeller.bio || null,
      profileImage: insertSeller.profileImage || null,
      bannerImage: insertSeller.bannerImage || null,
      socialLinks: insertSeller.socialLinks || null
    };
    this.sellers.set(id, seller);
    return seller;
  }

  async updateSeller(id: string, updates: Partial<Seller>): Promise<Seller | undefined> {
    const seller = this.sellers.get(id);
    if (!seller) return undefined;
    
    const updatedSeller = { ...seller, ...updates };
    this.sellers.set(id, updatedSeller);
    return updatedSeller;
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(cat => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { 
      ...insertCategory, 
      id,
      description: insertCategory.description || null,
      icon: insertCategory.icon || null
    };
    this.categories.set(id, category);
    return category;
  }

  // Product methods
  async getProducts(): Promise<ProductWithSeller[]> {
    const products = Array.from(this.products.values());
    return products.map(product => ({
      ...product,
      seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
    }));
  }

  async getProduct(id: string): Promise<ProductWithSeller | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    return {
      ...product,
      seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
    };
  }

  async getProductsBySeller(sellerId: string): Promise<ProductWithSeller[]> {
    const products = Array.from(this.products.values()).filter(p => p.sellerId === sellerId);
    return products.map(product => ({
      ...product,
      seller: this.sellers.get(sellerId) || null
    }));
  }

  async getProductsByCategory(categoryId: string): Promise<ProductWithSeller[]> {
    const products = Array.from(this.products.values()).filter(p => p.categoryId === categoryId);
    return products.map(product => ({
      ...product,
      seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
    }));
  }

  async getRacetteProducts(): Promise<ProductWithSeller[]> {
    const products = Array.from(this.products.values()).filter(p => p.isRacetteCollection);
    return products.map(product => ({
      ...product,
      seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
    }));
  }

  async getFeaturedProducts(): Promise<ProductWithSeller[]> {
    const products = Array.from(this.products.values()).filter(p => p.featured);
    return products.map(product => ({
      ...product,
      seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
    }));
  }

  async searchProducts(query: string): Promise<ProductWithSeller[]> {
    const lowerQuery = query.toLowerCase();
    const products = Array.from(this.products.values()).filter(p => 
      p.title.toLowerCase().includes(lowerQuery) || 
      p.description?.toLowerCase().includes(lowerQuery)
    );
    return products.map(product => ({
      ...product,
      seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
    }));
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id, 
      createdAt: new Date(),
      description: insertProduct.description || null,
      featured: insertProduct.featured || null,
      sellerId: insertProduct.sellerId || null,
      categoryId: insertProduct.categoryId || null,
      images: Array.isArray(insertProduct.images) ? insertProduct.images : null,
      isDigital: insertProduct.isDigital || null,
      isRacetteCollection: insertProduct.isRacetteCollection || null,
      inStock: insertProduct.inStock || null
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  // Blog methods
  async getBlogPosts(): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getPublishedBlogPosts(): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values())
      .filter(post => post.published)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    return this.blogPosts.get(id);
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    return Array.from(this.blogPosts.values()).find(post => post.slug === slug);
  }

  async getBlogPostsByCategory(category: string): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values())
      .filter(post => post.category === category && post.published)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createBlogPost(insertPost: InsertBlogPost): Promise<BlogPost> {
    const id = randomUUID();
    const post: BlogPost = { 
      ...insertPost, 
      id, 
      createdAt: new Date(),
      excerpt: insertPost.excerpt || null,
      image: insertPost.image || null,
      published: insertPost.published || false
    };
    this.blogPosts.set(id, post);
    return post;
  }

  // Cart methods
  async getCartItems(sessionId: string): Promise<CartItemWithProduct[]> {
    const items = Array.from(this.cartItems.values()).filter(item => item.sessionId === sessionId);
    return items.map(item => {
      const product = this.products.get(item.productId!);
      const productWithSeller = product ? {
        ...product,
        seller: product.sellerId ? this.sellers.get(product.sellerId) || null : null
      } : null;
      
      return {
        ...item,
        product: productWithSeller!
      };
    }).filter(item => item.product);
  }

  async addToCart(insertItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const existingItem = Array.from(this.cartItems.values()).find(
      item => item.sessionId === insertItem.sessionId && item.productId === insertItem.productId
    );

    if (existingItem) {
      existingItem.quantity += insertItem.quantity || 1;
      this.cartItems.set(existingItem.id, existingItem);
      return existingItem;
    }

    const id = randomUUID();
    const item: CartItem = { 
      ...insertItem, 
      id, 
      createdAt: new Date(),
      productId: insertItem.productId || null,
      quantity: insertItem.quantity || 1
    };
    this.cartItems.set(id, item);
    return item;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;
    
    item.quantity = quantity;
    this.cartItems.set(id, item);
    return item;
  }

  async removeFromCart(id: string): Promise<boolean> {
    return this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<boolean> {
    const items = Array.from(this.cartItems.values()).filter(item => item.sessionId === sessionId);
    items.forEach(item => this.cartItems.delete(item.id));
    return true;
  }

  // Seller application methods
  async getSellerApplications(): Promise<SellerApplication[]> {
    return Array.from(this.sellerApplications.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getSellerApplication(id: string): Promise<SellerApplication | undefined> {
    return this.sellerApplications.get(id);
  }

  async createSellerApplication(insertApplication: InsertSellerApplication): Promise<SellerApplication> {
    const id = randomUUID();
    const application: SellerApplication = { 
      ...insertApplication, 
      id,
      message: insertApplication.message || null,
      sampleImages: Array.isArray(insertApplication.sampleImages) ? insertApplication.sampleImages : null, 
      status: "pending",
      createdAt: new Date() 
    };
    this.sellerApplications.set(id, application);
    return application;
  }

  async updateSellerApplicationStatus(id: string, status: string): Promise<SellerApplication | undefined> {
    const application = this.sellerApplications.get(id);
    if (!application) return undefined;
    
    application.status = status;
    this.sellerApplications.set(id, application);
    return application;
  }

  // Newsletter methods
  async subscribeToNewsletter(insertSubscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    // Check if email already exists
    const existing = Array.from(this.newsletterSubscribers.values()).find(
      sub => sub.email === insertSubscriber.email
    );

    if (existing) {
      existing.subscribed = true;
      this.newsletterSubscribers.set(existing.id, existing);
      return existing;
    }

    const id = randomUUID();
    const subscriber: NewsletterSubscriber = { 
      ...insertSubscriber, 
      id, 
      subscribed: true,
      createdAt: new Date() 
    };
    this.newsletterSubscribers.set(id, subscriber);
    return subscriber;
  }

  async getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    return Array.from(this.newsletterSubscribers.values()).filter(sub => sub.subscribed);
  }
}

export const storage = new MemStorage();
