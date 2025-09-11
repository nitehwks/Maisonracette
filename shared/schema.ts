import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth (mandatory)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth (mandatory) 
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("user"), // user, content_provider, admin
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeAccountId: varchar("stripe_account_id"), // For sellers to receive payouts
  paypalMerchantId: varchar("paypal_merchant_id"), // For PayPal payouts
  bankAccountId: varchar("bank_account_id"), // For direct bank transfers
  cryptoWalletAddress: varchar("crypto_wallet_address"), // For crypto payouts
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sellers = pgTable("sellers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // Link to authenticated user
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  bio: text("bio"),
  profileImage: text("profile_image"),
  bannerImage: text("banner_image"),
  socialLinks: jsonb("social_links").$type<Record<string, string>>(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  salesCount: integer("sales_count").default(0), // Track sales for fee calculation
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  icon: text("icon"),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").references(() => sellers.id),
  categoryId: varchar("category_id").references(() => categories.id),
  title: text("title").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  images: jsonb("images").$type<string[]>().default([]),
  isDigital: boolean("is_digital").default(false),
  isRacetteCollection: boolean("is_racette_collection").default(false),
  inStock: boolean("in_stock").default(true),
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  image: text("image"),
  category: text("category").notNull(), // faith, creator-story, tutorial
  author: text("author").notNull(),
  published: boolean("published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  productId: varchar("product_id").references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sellerApplications = pgTable("seller_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  bio: text("bio").notNull(),
  productType: text("product_type").notNull(),
  sampleImages: jsonb("sample_images").$type<string[]>().default([]),
  message: text("message"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  subscribed: boolean("subscribed").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment and transaction tables
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  sellerId: varchar("seller_id").references(() => sellers.id),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).notNull(),
  sellerAmount: decimal("seller_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method").notNull(), // stripe, paypal, crypto, bank
  paymentStatus: varchar("payment_status").notNull().default("pending"), // pending, completed, failed, refunded
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  paypalOrderId: varchar("paypal_order_id"),
  cryptoTransactionId: varchar("crypto_transaction_id"),
  cryptoPaymentAddress: varchar("crypto_payment_address"), // NOWPayments payment address
  cryptoCurrency: varchar("crypto_currency"), // BTC, ETH, USDC, etc.
  cryptoAmount: decimal("crypto_amount", { precision: 18, scale: 8 }), // Amount in crypto
  cryptoNetworkFee: decimal("crypto_network_fee", { precision: 18, scale: 8 }), // Network fee in crypto
  cryptoExchangeRate: decimal("crypto_exchange_rate", { precision: 18, scale: 8 }), // Exchange rate at time of payment
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id),
  productId: varchar("product_id").references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payouts = pgTable("payouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").references(() => sellers.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  payoutMethod: varchar("payout_method").notNull(), // stripe, paypal, bank, crypto
  status: varchar("status").notNull().default("pending"), // pending, completed, failed
  stripeTransferId: varchar("stripe_transfer_id"),
  paypalPayoutId: varchar("paypal_payout_id"),
  bankTransactionId: varchar("bank_transaction_id"),
  cryptoTransactionId: varchar("crypto_transaction_id"),
  createdAt: timestamp("created_at").defaultNow(),
  processedAt: timestamp("processed_at"),
});

export const platformFees = pgTable("platform_fees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  feeRate: decimal("fee_rate", { precision: 5, scale: 2 }).notNull(), // 10.00 or 20.00
  status: varchar("status").notNull().default("collected"), // collected, pending
  createdAt: timestamp("created_at").defaultNow(),
});

export const siteBankAccount = pgTable("site_bank_account", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bankName: varchar("bank_name").notNull(),
  accountNumber: varchar("account_number").notNull(),
  routingNumber: varchar("routing_number").notNull(),
  accountHolderName: varchar("account_holder_name").notNull(),
  stripeAccountId: varchar("stripe_account_id"), // For Stripe bank transfers
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Crypto payment notifications table to track NOWPayments IPNs
export const cryptoPaymentNotifications = pgTable("crypto_payment_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id),
  paymentId: varchar("payment_id").notNull(), // NOWPayments payment ID
  paymentStatus: varchar("payment_status").notNull(), // waiting, confirming, confirmed, sending, partially_paid, finished, failed, refunded, expired
  actuallyPaid: decimal("actually_paid", { precision: 18, scale: 8 }), // Amount actually paid
  payCurrency: varchar("pay_currency").notNull(), // Currency used for payment
  priceAmount: decimal("price_amount", { precision: 10, scale: 2 }), // Original price in fiat
  priceCurrency: varchar("price_currency").notNull(), // Original currency (USD)
  payAmount: decimal("pay_amount", { precision: 18, scale: 8 }), // Expected amount in crypto
  networkFee: decimal("network_fee", { precision: 18, scale: 8 }), // Network fee
  txnId: varchar("txn_id"), // Blockchain transaction ID
  ipnCallbackData: jsonb("ipn_callback_data"), // Full IPN data from NOWPayments
  isVerified: boolean("is_verified").default(false), // Whether the IPN was verified
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Store subscriptions table for $15/month billing
export const storeSubscriptions = pgTable("store_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").references(() => sellers.id).notNull(),
  stripeCustomerId: varchar("stripe_customer_id").notNull(), // Stripe customer ID for the seller
  stripeSubscriptionId: varchar("stripe_subscription_id").notNull(), // Stripe subscription ID
  stripePriceId: varchar("stripe_price_id").notNull(), // Stripe price ID for $15/month
  subscriptionStatus: varchar("subscription_status").notNull().default("trialing"), // trialing, active, past_due, canceled, unpaid
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  trialEnd: timestamp("trial_end"), // End of free trial (first month)
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  monthlyAmount: decimal("monthly_amount", { precision: 10, scale: 2 }).notNull().default("15.00"), // $15/month
  totalPaid: decimal("total_paid", { precision: 10, scale: 2 }).default("0.00"), // Total amount paid
  lastPaymentDate: timestamp("last_payment_date"),
  nextPaymentDate: timestamp("next_payment_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subscription invoices table to track billing history
export const subscriptionInvoices = pgTable("subscription_invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriptionId: varchar("subscription_id").references(() => storeSubscriptions.id).notNull(),
  stripeInvoiceId: varchar("stripe_invoice_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").notNull().default("USD"),
  invoiceStatus: varchar("invoice_status").notNull(), // draft, open, paid, void, uncollectible
  billingReason: varchar("billing_reason").notNull(), // subscription_cycle, subscription_create, subscription_update
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Images table for storing uploaded image metadata
export const images = pgTable("images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(), // User who uploaded the image
  filename: text("filename").notNull(), // Generated filename in object storage
  originalName: text("original_name").notNull(), // Original filename from user
  url: text("url").notNull(), // Full URL to access the image
  size: integer("size").notNull(), // File size in bytes
  mimeType: varchar("mime_type").notNull(), // MIME type (image/jpeg, image/png, etc.)
  width: integer("width"), // Image width in pixels
  height: integer("height"), // Image height in pixels
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for authentication
export const upsertUserSchema = createInsertSchema(users).omit({ createdAt: true, updatedAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSellerSchema = createInsertSchema(sellers).omit({ id: true, createdAt: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({ id: true, createdAt: true });
export const insertCartItemSchema = createInsertSchema(cartItems).omit({ id: true, createdAt: true });
export const insertSellerApplicationSchema = createInsertSchema(sellerApplications).omit({ id: true, createdAt: true, status: true });
export const insertNewsletterSubscriberSchema = createInsertSchema(newsletterSubscribers).omit({ id: true, createdAt: true, subscribed: true });

// Payment system insert schemas
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true, createdAt: true });
export const insertPayoutSchema = createInsertSchema(payouts).omit({ id: true, createdAt: true, processedAt: true });
export const insertPlatformFeeSchema = createInsertSchema(platformFees).omit({ id: true, createdAt: true });
export const insertSiteBankAccountSchema = createInsertSchema(siteBankAccount).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCryptoPaymentNotificationSchema = createInsertSchema(cryptoPaymentNotifications).omit({ id: true, createdAt: true, updatedAt: true });
export const insertStoreSubscriptionSchema = createInsertSchema(storeSubscriptions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSubscriptionInvoiceSchema = createInsertSchema(subscriptionInvoices).omit({ id: true, createdAt: true });
export const insertImageSchema = createInsertSchema(images).omit({ id: true, createdAt: true });

// Additional schemas for account settings
export const updateProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  profileImageUrl: z.string().url().optional().or(z.literal("")),
});

export const updatePaymentInfoSchema = z.object({
  stripeAccountId: z.string().optional(),
  paypalMerchantId: z.string().optional(),
  bankAccountId: z.string().optional(),
  cryptoWalletAddress: z.string().optional(),
});

// Types for authentication
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>; // For Replit Auth
export type UpdateProfile = z.infer<typeof updateProfileSchema>;
export type UpdatePaymentInfo = z.infer<typeof updatePaymentInfoSchema>;
export type Seller = typeof sellers.$inferSelect;
export type InsertSeller = z.infer<typeof insertSellerSchema>;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type SellerApplication = typeof sellerApplications.$inferSelect;
export type InsertSellerApplication = z.infer<typeof insertSellerApplicationSchema>;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = z.infer<typeof insertNewsletterSubscriberSchema>;

// Payment system types
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type Payout = typeof payouts.$inferSelect;
export type InsertPayout = z.infer<typeof insertPayoutSchema>;
export type PlatformFee = typeof platformFees.$inferSelect;
export type InsertPlatformFee = z.infer<typeof insertPlatformFeeSchema>;
export type SiteBankAccount = typeof siteBankAccount.$inferSelect;
export type InsertSiteBankAccount = z.infer<typeof insertSiteBankAccountSchema>;
export type CryptoPaymentNotification = typeof cryptoPaymentNotifications.$inferSelect;
export type InsertCryptoPaymentNotification = z.infer<typeof insertCryptoPaymentNotificationSchema>;
export type StoreSubscription = typeof storeSubscriptions.$inferSelect;
export type InsertStoreSubscription = z.infer<typeof insertStoreSubscriptionSchema>;
export type SubscriptionInvoice = typeof subscriptionInvoices.$inferSelect;
export type InsertSubscriptionInvoice = z.infer<typeof insertSubscriptionInvoiceSchema>;
export type Image = typeof images.$inferSelect;
export type InsertImage = z.infer<typeof insertImageSchema>;

// Extended types for API responses
export type ProductWithSeller = Product & { seller: Seller | null };
export type CartItemWithProduct = CartItem & { product: ProductWithSeller };
export type OrderWithItems = Order & { items: (OrderItem & { product: Product })[] };
export type OrderWithSeller = Order & { seller: Seller | null };
export type PayoutWithSeller = Payout & { seller: Seller };
export type StoreSubscriptionWithSeller = StoreSubscription & {
  seller: {
    id: string;
    name: string;
    email: string;
    status: string;
  };
};
