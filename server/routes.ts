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
  insertNewsletterSubscriberSchema,
  upsertUserSchema,
  updatePaymentInfoSchema
} from "@shared/schema";
import { 
  calculatePlatformFee,
  createOrderWithFees,
  processSaleCompletion,
  getSalesStats,
  getFeeRatePreview,
  simulateFeesForSales
} from "./utils/feeCalculation";
import Stripe from "stripe";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import multer from "multer";

// Initialize Stripe with better error handling
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || process.env.TESTING_STRIPE_SECRET_KEY;
let stripe: Stripe | null = null;

if (!stripeSecretKey) {
  console.warn('Warning: Missing Stripe secret key. Stripe functionality will be disabled.');
} else if (stripeSecretKey.startsWith('pk_')) {
  console.error('Error: Invalid Stripe configuration - Got publishable key instead of secret key. Secret keys should start with "sk_". Stripe functionality will be disabled.');
} else if (!stripeSecretKey.startsWith('sk_')) {
  console.warn('Warning: Stripe key does not start with "sk_". Stripe functionality may not work properly.');
  try {
    stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-08-27.basil",
    });
    console.log('Initializing Stripe with configured secret key.');
  } catch (error) {
    console.error('Failed to initialize Stripe:', error);
    stripe = null;
  }
} else {
  try {
    stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-08-27.basil",
    });
    console.log('Initializing Stripe with configured secret key.');
  } catch (error) {
    console.error('Failed to initialize Stripe:', error);
    stripe = null;
  }
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Helper function to check if Stripe is available
function requireStripe(): Stripe {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please check your Stripe secret key configuration.');
  }
  return stripe;
}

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
  
  // User profile update routes
  app.patch('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const user = (req as any).userData;
      const updates = req.body;
      
      // Validate the update data using the upsert schema (partial)
      const profileSchema = upsertUserSchema.partial();
      const validatedUpdates = profileSchema.parse(updates);
      
      // Remove fields that shouldn't be updated via profile endpoint
      const { id, role, ...allowedUpdates } = validatedUpdates;
      
      const updatedUser = await storage.updateUser(user.id, allowedUpdates);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error updating user profile:", error);
      res.status(400).json({ error: error.message });
    }
  });

  app.patch('/api/user/payment-info', isAuthenticated, async (req: any, res) => {
    try {
      const user = (req as any).userData;
      const updates = req.body;
      
      // Validate the update data using the payment schema
      const validatedUpdates = updatePaymentInfoSchema.parse(updates);
      
      const updatedUser = await storage.updateUser(user.id, validatedUpdates);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error updating payment info:", error);
      res.status(400).json({ error: error.message });
    }
  });
  
  // Admin routes for user management
  // Admin user management routes
  app.get('/api/admin/users', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/admin/users/:id/role', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      
      if (!['user', 'content_provider', 'admin'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      const updatedUser = await storage.updateUser(id, { role });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  app.delete('/api/admin/users/:id', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const userData = (req as any).userData;
      
      // Prevent deleting yourself
      if (id === userData.id) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }
      
      const success = await storage.deleteUser(id);
      
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Payment analytics routes
  
  // Top sellers endpoint with real performance data
  app.get('/api/admin/analytics/top-sellers', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const platformFees = await storage.getAllPlatformFees();
      const sellers = await storage.getSellers();
      const orders = await storage.getAllOrders();
      
      // Create order to seller mapping
      const orderToSeller = new Map();
      orders.forEach((order: any) => {
        if (order.sellerId) {
          orderToSeller.set(order.id, order.sellerId);
        }
      });
      
      // Aggregate sales and revenue by seller
      const sellerStats = new Map();
      
      // Initialize seller stats
      sellers.forEach((seller: any) => {
        sellerStats.set(seller.id, {
          id: seller.id,
          name: seller.name,
          email: seller.email,
          status: seller.status,
          totalSales: 0,
          totalRevenue: 0,
          platformFees: 0
        });
      });
      
      // Aggregate platform fees by seller through orders
      platformFees.forEach((fee: any) => {
        const sellerId = orderToSeller.get(fee.orderId);
        if (sellerId && sellerStats.has(sellerId)) {
          const stats = sellerStats.get(sellerId);
          stats.totalSales += 1;
          stats.totalRevenue += parseFloat(fee.amount) || 0;
          stats.platformFees += parseFloat(fee.amount) * (parseFloat(fee.feeRate) / 100) || 0;
        }
      });
      
      // Convert to array and sort by revenue
      const topSellers = Array.from(sellerStats.values())
        .filter((seller: any) => seller.totalSales > 0)
        .sort((a: any, b: any) => b.totalRevenue - a.totalRevenue)
        .slice(0, 10)
        .map((seller: any) => ({
          ...seller,
          totalRevenue: seller.totalRevenue.toFixed(2),
          platformFees: seller.platformFees.toFixed(2)
        }));
      
      console.log(`Top sellers: ${topSellers.length} sellers with sales`);
      res.json(topSellers);
    } catch (error) {
      console.error('Error fetching top sellers:', error);
      res.status(500).json({ message: 'Failed to fetch top sellers data' });
    }
  });
  
  // Daily analytics time series
  app.get('/api/admin/analytics/timeseries', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const platformFees = await storage.getAllPlatformFees();
      const days = parseInt(req.query.days as string) || 30;
      
      // Group transactions by day
      const dailyData = new Map();
      const now = new Date();
      
      // Initialize last N days
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dayKey = date.toISOString().split('T')[0];
        dailyData.set(dayKey, {
          date: dayKey,
          transactions: 0,
          revenue: 0,
          volume: 0
        });
      }
      
      // Aggregate actual data
      platformFees.forEach((fee: any) => {
        if (fee.createdAt) {
          const dayKey = new Date(fee.createdAt).toISOString().split('T')[0];
          if (dailyData.has(dayKey)) {
            const day = dailyData.get(dayKey);
            day.transactions += 1;
            const feeAmount = parseFloat(fee.amount) * (parseFloat(fee.feeRate) / 100);
            day.revenue += feeAmount || 0;
            day.volume += parseFloat(fee.amount) || 0;
          }
        }
      });
      
      const timeSeriesData = Array.from(dailyData.values())
        .map(day => ({
          ...day,
          revenue: Number(day.revenue.toFixed(2)),
          volume: Number(day.volume.toFixed(2))
        }));
      
      console.log(`Time series: ${timeSeriesData.length} days of data`);
      res.json(timeSeriesData);
    } catch (error) {
      console.error('Error fetching time series:', error);
      res.status(500).json({ message: 'Failed to fetch time series data' });
    }
  });

  app.get('/api/admin/analytics/overview', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      // Get payment stats from platform fees
      const platformFees = await storage.getAllPlatformFees();
      const storeSubscriptions = await storage.getAllStoreSubscriptionsWithSellers();
      
      console.log(`Analytics: Found ${platformFees.length} platform fees, ${storeSubscriptions.length} subscriptions`);
      
      // Helper function for safe number parsing
      const safeParseFloat = (value: any): number => {
        if (value === null || value === undefined || value === '') return 0;
        const parsed = typeof value === 'string' ? parseFloat(value) : Number(value);
        return isNaN(parsed) ? 0 : parsed;
      };
      
      // Calculate totals with safe parsing
      const totalRevenue = platformFees.reduce((sum: number, fee: any) => {
        const orderAmount = safeParseFloat(fee.amount);
        const feeRate = safeParseFloat(fee.feeRate);
        const feeAmount = (orderAmount * feeRate) / 100;
        console.log(`Processing fee ${fee.id}: amount=${fee.amount}, feeRate=${fee.feeRate} -> platformFee=${feeAmount}`);
        return sum + feeAmount;
      }, 0);
      
      const totalTransactions = platformFees.length;
      const activeSubscriptions = storeSubscriptions.filter(sub => sub.subscriptionStatus === 'active').length;
      const totalSubscriptionRevenue = activeSubscriptions * 15; // $15/month
      
      // Calculate growth metrics from actual data
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
      
      const recentFees = platformFees.filter((fee: any) => 
        fee.createdAt && new Date(fee.createdAt) >= thirtyDaysAgo
      );
      const previousFees = platformFees.filter((fee: any) => 
        fee.createdAt && 
        new Date(fee.createdAt) >= sixtyDaysAgo && 
        new Date(fee.createdAt) < thirtyDaysAgo
      );
      
      const recentRevenue = recentFees.reduce((sum: number, fee: any) => {
        const orderAmount = safeParseFloat(fee.amount);
        const feeRate = safeParseFloat(fee.feeRate);
        return sum + (orderAmount * feeRate) / 100;
      }, 0);
      const previousRevenue = previousFees.reduce((sum: number, fee: any) => {
        const orderAmount = safeParseFloat(fee.amount);
        const feeRate = safeParseFloat(fee.feeRate);
        return sum + (orderAmount * feeRate) / 100;
      }, 0);
      const recentTransactions = recentFees.length;
      const previousTransactions = previousFees.length;
      
      const revenueGrowth = previousRevenue > 0 ? 
        ((recentRevenue - previousRevenue) / previousRevenue) * 100 : 0;
      const transactionGrowth = previousTransactions > 0 ? 
        ((recentTransactions - previousTransactions) / previousTransactions) * 100 : 0;
      
      // Calculate subscription growth (simplified)
      const subscriptionGrowth = Math.max(0, (activeSubscriptions - 1) * 25); // Assume 25% per new subscription
      
      // Group by month for trend data with safe parsing
      const monthlyData = platformFees.reduce((acc: Record<string, number>, fee: any) => {
        const month = fee.createdAt ? new Date(fee.createdAt).toISOString().substring(0, 7) : 'unknown';
        const orderAmount = safeParseFloat(fee.amount);
        const feeRate = safeParseFloat(fee.feeRate);
        const feeAmount = (orderAmount * feeRate) / 100;
        acc[month] = (acc[month] || 0) + feeAmount;
        return acc;
      }, {} as Record<string, number>);

      const monthlyRevenue = Object.entries(monthlyData)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6) // Last 6 months
        .map(([month, revenue]) => ({ month, revenue: Number(revenue.toFixed(2)) }));

      console.log(`Analytics totals: revenue=${totalRevenue}, transactions=${totalTransactions}, subscriptions=${activeSubscriptions}`);

      res.json({
        totalRevenue: totalRevenue.toFixed(2),
        totalTransactions,
        activeSubscriptions,
        totalSubscriptionRevenue: totalSubscriptionRevenue.toFixed(2),
        monthlyRevenue,
        growthMetrics: {
          revenueGrowth: Number(revenueGrowth.toFixed(1)),
          transactionGrowth: Number(transactionGrowth.toFixed(1)),
          subscriptionGrowth: Number(subscriptionGrowth.toFixed(1)),
          trend: revenueGrowth > 5 ? 'up' : revenueGrowth < -5 ? 'down' : 'stable'
        },
        feeStructure: {
          first5Sales: "10%",
          sales6Plus: "20%",
          monthlySubscription: "$15.00"
        }
      });
    } catch (error) {
      console.error("Error fetching analytics overview:", error);
      res.status(500).json({ message: "Failed to fetch analytics data" });
    }
  });

  app.get('/api/admin/analytics/transactions', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const platformFees = await storage.getAllPlatformFees();
      
      // Helper function for safe number formatting
      const safeFormatNumber = (value: any): string => {
        if (value === null || value === undefined || value === '') return '0.00';
        const parsed = typeof value === 'string' ? parseFloat(value) : Number(value);
        return isNaN(parsed) ? '0.00' : parsed.toFixed(2);
      };
      
      const transactions = platformFees.map((fee: any) => {
        const orderAmount = parseFloat(fee.amount) || 0;
        const feeRate = parseFloat(fee.feeRate) || 0;
        const platformFee = (orderAmount * feeRate) / 100;
        const sellerAmount = orderAmount - platformFee;
        
        console.log(`Transaction ${fee.id}: amount=${fee.amount}, feeRate=${fee.feeRate}, platformFee=${platformFee}`);
        return {
          id: fee.id,
          orderId: fee.orderId,
          orderAmount: safeFormatNumber(orderAmount),
          platformFee: safeFormatNumber(platformFee),
          sellerAmount: safeFormatNumber(sellerAmount),
          feeRate: fee.feeRate || '0',
          createdAt: fee.createdAt
        };
      });
      
      console.log(`Returning ${transactions.length} transactions for analytics`);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transaction data" });
    }
  });

  // System settings routes
  app.get('/api/admin/system/status', isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const status = {
        database: 'connected',
        authentication: 'active',
        payments: {
          stripe: !!process.env.STRIPE_SECRET_KEY,
          paypal: !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET),
          crypto: !!process.env.NOWPAYMENTS_API_KEY
        },
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString()
      };
      
      res.json(status);
    } catch (error) {
      console.error("Error fetching system status:", error);
      res.status(500).json({ message: "Failed to fetch system status" });
    }
  });
  
  // Simple test route for debugging
  app.get('/api/test', (req, res) => {
    res.json({ message: "Test route working", timestamp: new Date().toISOString() });
  });

  // Get session ID for cart operations
  const getSessionId = (req: any) => {
    if (!req.session.id) {
      req.session.id = Math.random().toString(36).substring(2);
      // Mark session as modified to ensure it gets saved
      req.session.save((err: any) => {
        if (err) console.error('Session save error:', err);
      });
    }
    return req.session.id;
  };

  // Payment processing routes
  
  // Stripe payment routes
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, sellerId } = req.body;
      
      if (!amount || !sellerId) {
        return res.status(400).json({ error: "Amount and sellerId are required" });
      }
      
      // Calculate platform fees
      const feeBreakdown = await calculatePlatformFee(sellerId, amount);
      
      const stripeClient = requireStripe();
      const paymentIntent = await stripeClient.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          sellerId,
          platformFee: feeBreakdown.platformFee.toString(),
          sellerAmount: feeBreakdown.sellerAmount.toString()
        }
      });
      
      res.json({ 
        clientSecret: paymentIntent.client_secret,
        feeBreakdown: {
          orderAmount: feeBreakdown.orderAmount.toString(),
          platformFee: feeBreakdown.platformFee.toString(),
          sellerAmount: feeBreakdown.sellerAmount.toString(),
          feeRate: feeBreakdown.feeRate
        }
      });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ error: "Failed to create payment intent: " + error.message });
    }
  });
  
  // Store Subscription Management Routes
  
  // Create or ensure Stripe subscription product exists
  app.post("/api/subscriptions/setup-product", async (req, res) => {
    try {
      // Check if product already exists by searching
      const stripeClient = requireStripe();
      const products = await stripeClient.products.list({
        active: true,
        limit: 100
      });
      
      let subscriptionProduct = products.data.find(p => p.metadata?.type === 'store_subscription');
      
      if (!subscriptionProduct) {
        // Create the product
        subscriptionProduct = await stripeClient.products.create({
          name: 'Monthly Store Subscription',
          description: 'Monthly subscription fee for store access on Maison Racette marketplace',
          metadata: {
            type: 'store_subscription'
          }
        });
      }
      
      // Check if price already exists
      const prices = await stripeClient.prices.list({
        product: subscriptionProduct.id,
        active: true,
        limit: 100
      });
      
      let subscriptionPrice = prices.data.find(p => 
        p.unit_amount === 1500 && // $15.00
        p.currency === 'usd' && 
        p.recurring?.interval === 'month'
      );
      
      if (!subscriptionPrice) {
        // Create the price
        subscriptionPrice = await stripeClient.prices.create({
          product: subscriptionProduct.id,
          unit_amount: 1500, // $15.00 in cents
          currency: 'usd',
          recurring: {
            interval: 'month',
            trial_period_days: 30 // First month free
          },
          metadata: {
            type: 'store_subscription_monthly'
          }
        });
      }
      
      res.json({
        product: subscriptionProduct,
        price: subscriptionPrice
      });
    } catch (error: any) {
      console.error("Error setting up subscription product:", error);
      res.status(500).json({ error: "Failed to setup subscription product: " + error.message });
    }
  });
  
  // Create subscription for a store
  app.post("/api/subscriptions/create", async (req, res) => {
    try {
      const { sellerId, customerEmail } = req.body;
      
      if (!sellerId || !customerEmail) {
        return res.status(400).json({ error: "sellerId and customerEmail are required" });
      }
      
      // Check if seller already has a subscription
      const existingSubscription = await storage.getStoreSubscription(sellerId);
      if (existingSubscription) {
        return res.status(409).json({ error: "Store already has an active subscription" });
      }
      
      // Get seller info
      const seller = await storage.getSeller(sellerId);
      if (!seller) {
        return res.status(404).json({ error: "Seller not found" });
      }
      
      // Create or get Stripe customer
      const stripeClient = requireStripe();
      let customer;
      const existingCustomers = await stripeClient.customers.list({
        email: customerEmail,
        limit: 1
      });
      
      if (existingCustomers.data.length > 0) {
        customer = existingCustomers.data[0];
      } else {
        customer = await stripeClient.customers.create({
          email: customerEmail,
          name: seller.name,
          metadata: {
            sellerId: seller.id
          }
        });
      }
      
      // Get the subscription price
      const prices = await stripeClient.prices.list({
        active: true,
        limit: 100
      });
      
      const subscriptionPrice = prices.data.find(p => 
        p.unit_amount === 1500 && 
        p.currency === 'usd' && 
        p.recurring?.interval === 'month' &&
        p.metadata?.type === 'store_subscription_monthly'
      );
      
      if (!subscriptionPrice) {
        return res.status(500).json({ error: "Subscription price not found. Please setup the subscription product first." });
      }
      
      // Create the subscription with trial
      const subscription = await stripeClient.subscriptions.create({
        customer: customer.id,
        items: [
          {
            price: subscriptionPrice.id,
          },
        ],
        trial_period_days: 30, // First month free
        metadata: {
          sellerId: seller.id
        }
      });
      
      // Store subscription in database
      const subscriptionData = {
        sellerId: seller.id,
        stripeCustomerId: customer.id,
        stripeSubscriptionId: subscription.id,
        stripePriceId: subscriptionPrice.id,
        subscriptionStatus: subscription.status as string,
        currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
        currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
        trialEnd: (subscription as any).trial_end ? new Date((subscription as any).trial_end * 1000) : null,
        cancelAtPeriodEnd: (subscription as any).cancel_at_period_end,
        monthlyAmount: "15.00",
        totalPaid: "0.00"
      };
      
      await storage.createStoreSubscription(subscriptionData);
      
      res.json({
        subscription: subscription,
        customer: customer,
        message: "Subscription created successfully with 30-day free trial"
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ error: "Failed to create subscription: " + error.message });
    }
  });
  
  // Get subscription status for a store
  app.get("/api/subscriptions/store/:sellerId", async (req, res) => {
    try {
      const { sellerId } = req.params;
      
      const subscription = await storage.getStoreSubscription(sellerId);
      if (!subscription) {
        return res.status(404).json({ error: "No subscription found for this store" });
      }
      
      // Get latest status from Stripe
      const stripeClient = requireStripe();
      const stripeSubscription = await stripeClient.subscriptions.retrieve(subscription.stripeSubscriptionId);
      
      // Update local status if different
      if (stripeSubscription.status !== subscription.subscriptionStatus) {
        await storage.updateStoreSubscriptionStatus(subscription.id, {
          subscriptionStatus: stripeSubscription.status,
          currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
          currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
          trialEnd: (stripeSubscription as any).trial_end ? new Date((stripeSubscription as any).trial_end * 1000) : null,
          cancelAtPeriodEnd: (stripeSubscription as any).cancel_at_period_end
        });
      }
      
      res.json({
        subscription: {
          ...subscription,
          subscriptionStatus: stripeSubscription.status,
          currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
          currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
          trialEnd: (stripeSubscription as any).trial_end ? new Date((stripeSubscription as any).trial_end * 1000) : null,
          cancelAtPeriodEnd: (stripeSubscription as any).cancel_at_period_end
        },
        stripeSubscription: stripeSubscription
      });
    } catch (error: any) {
      console.error("Error getting subscription:", error);
      res.status(500).json({ error: "Failed to get subscription: " + error.message });
    }
  });
  
  // Cancel subscription at period end (Admin only)
  app.post("/api/subscriptions/:subscriptionId/cancel", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { subscriptionId } = req.params;
      console.log(`Attempting to cancel subscription: ${subscriptionId}`);
      
      const subscription = await storage.getStoreSubscriptionById(subscriptionId);
      if (!subscription) {
        console.log(`Subscription not found: ${subscriptionId}`);
        return res.status(404).json({ error: "Subscription not found" });
      }
      
      console.log(`Found subscription with ID: ${subscriptionId}`);
      console.log('Using configured Stripe secret key for cancellation.');
      
      // Cancel at period end in Stripe
      console.log(`Calling Stripe API to cancel subscription: ${subscription.stripeSubscriptionId}`);
      const stripeClient = requireStripe();
      const updatedSubscription = await stripeClient.subscriptions.update(subscription.stripeSubscriptionId, {
        cancel_at_period_end: true
      });
      
      console.log(`Stripe cancellation successful: ${updatedSubscription.id}`);
      
      // Update local record
      await storage.updateStoreSubscriptionStatus(subscriptionId, {
        cancelAtPeriodEnd: true
      });
      
      console.log(`Local database updated for subscription: ${subscriptionId}`);
      
      res.json({
        message: "Subscription will be canceled at the end of the current billing period",
        subscription: updatedSubscription
      });
    } catch (error: any) {
      console.error("Error canceling subscription:", error);
      console.error("Error details:", error.code, error.type, error.param);
      res.status(500).json({ error: "Failed to cancel subscription: " + error.message });
    }
  });
  
  // Admin subscription management routes
  app.get("/api/admin/subscriptions", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      // Get all subscriptions with seller information
      const subscriptions = await storage.getAllStoreSubscriptionsWithSellers();
      res.json(subscriptions);
    } catch (error: any) {
      console.error("Error fetching admin subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch subscriptions: " + error.message });
    }
  });
  
  // PayPal payment routes
  app.get("/api/paypal/setup", loadPaypalDefault);
  app.post("/api/paypal/order", createPaypalOrder);
  app.post("/api/paypal/order/:orderID/capture", capturePaypalOrder);
  
  // Fee calculation and order management routes
  app.post("/api/fees/calculate", async (req, res) => {
    try {
      const { sellerId, amount } = req.body;
      
      if (!sellerId || !amount) {
        return res.status(400).json({ error: "sellerId and amount are required" });
      }
      
      const feeBreakdown = await calculatePlatformFee(sellerId, amount);
      
      res.json({
        orderAmount: feeBreakdown.orderAmount.toString(),
        feeRate: feeBreakdown.feeRate,
        platformFee: feeBreakdown.platformFee.toString(),
        sellerAmount: feeBreakdown.sellerAmount.toString()
      });
    } catch (error: any) {
      console.error("Error calculating fees:", error);
      res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/sellers/:id/stats", async (req, res) => {
    try {
      const { id } = req.params;
      const stats = await getSalesStats(id);
      
      res.json({
        sellerId: stats.sellerId,
        salesCount: stats.salesCount,
        totalEarnings: stats.totalEarnings.toString(),
        currentFeeRate: stats.currentFeeRate,
        salesUntilNextTier: stats.salesUntilNextTier
      });
    } catch (error: any) {
      console.error("Error getting seller stats:", error);
      res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/sellers/:id/fee-preview", async (req, res) => {
    try {
      const { id } = req.params;
      const preview = await getFeeRatePreview(id);
      
      res.json({
        currentRate: preview.currentRate,
        nextRate: preview.nextRate,
        salesUntilNextTier: preview.salesUntilNextTier
      });
    } catch (error: any) {
      console.error("Error getting fee preview:", error);
      res.status(500).json({ error: error.message });
    }
  });
  
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      const order = await createOrderWithFees(orderData);
      
      res.json(order);
    } catch (error: any) {
      console.error("Error creating order:", error);
      res.status(500).json({ error: error.message });
    }
  });
  
  app.post("/api/orders/:id/complete", async (req, res) => {
    try {
      const { id } = req.params;
      await processSaleCompletion(id);
      
      res.json({ message: "Sale completed successfully" });
    } catch (error: any) {
      console.error("Error completing sale:", error);
      res.status(500).json({ error: error.message });
    }
  });
  
  app.post("/api/fees/simulate", async (req, res) => {
    try {
      const { sellerId, saleAmounts } = req.body;
      
      if (!sellerId || !Array.isArray(saleAmounts)) {
        return res.status(400).json({ error: "sellerId and saleAmounts array are required" });
      }
      
      const simulation = await simulateFeesForSales(sellerId, saleAmounts);
      
      res.json({
        sellerId: sellerId,
        sales: simulation.map((sale: any) => ({
          saleNumber: sale.saleNumber,
          amount: sale.amount.toString(),
          feeRate: sale.feeRate,
          platformFee: sale.platformFee.toString(),
          sellerAmount: sale.sellerAmount.toString()
        }))
      });
    } catch (error: any) {
      console.error("Error simulating fees:", error);
      res.status(500).json({ error: error.message });
    }
  });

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

  // Get current user's seller account (secure endpoint)
  app.get("/api/sellers/me", isAuthenticated, async (req: any, res) => {
    try {
      const user = (req as any).userData;
      const seller = await storage.getSellerByEmail(user.email);
      
      if (!seller) {
        return res.status(404).json({ message: "Seller account not found" });
      }
      
      res.json(seller);
    } catch (error) {
      console.error("Error fetching current user's seller account:", error);
      res.status(500).json({ message: "Failed to fetch seller account" });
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
      
      // If approved, create a Stripe subscription automatically
      if (status === 'approved') {
        try {
          // Get the seller record to get the seller ID
          const seller = await storage.getSellerByEmail(application.email);
          
          if (seller) {
            // Check if subscription already exists
            const existingSubscription = await storage.getStoreSubscription(seller.id);
            
            if (!existingSubscription) {
              // Create or get Stripe customer
              const stripeClient = requireStripe();
              let customer;
              const existingCustomers = await stripeClient.customers.list({
                email: application.email,
                limit: 1
              });
              
              if (existingCustomers.data.length > 0) {
                customer = existingCustomers.data[0];
              } else {
                customer = await stripeClient.customers.create({
                  email: application.email,
                  name: application.name,
                  metadata: {
                    sellerId: seller.id,
                    applicationId: application.id
                  }
                });
              }
              
              // Get the subscription price
              const prices = await stripeClient.prices.list({
                active: true,
                limit: 100
              });
              
              const subscriptionPrice = prices.data.find(p => 
                p.unit_amount === 1500 && 
                p.currency === 'usd' && 
                p.recurring?.interval === 'month' &&
                p.metadata?.type === 'store_subscription_monthly'
              );
              
              if (subscriptionPrice) {
                // Create the subscription with trial
                const subscription = await stripeClient.subscriptions.create({
                  customer: customer.id,
                  items: [
                    {
                      price: subscriptionPrice.id,
                    },
                  ],
                  trial_period_days: 30, // First month free
                  metadata: {
                    sellerId: seller.id,
                    applicationId: application.id
                  }
                });
                
                // Store subscription in database
                const subscriptionData = {
                  sellerId: seller.id,
                  stripeCustomerId: customer.id,
                  stripeSubscriptionId: subscription.id,
                  stripePriceId: subscriptionPrice.id,
                  subscriptionStatus: subscription.status as string,
                  currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
                  currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
                  trialEnd: (subscription as any).trial_end ? new Date((subscription as any).trial_end * 1000) : null,
                  cancelAtPeriodEnd: (subscription as any).cancel_at_period_end,
                  monthlyAmount: "15.00",
                  totalPaid: "0.00"
                };
                
                await storage.createStoreSubscription(subscriptionData);
                
                console.log(`✅ Subscription created for approved seller: ${seller.id} (${application.name})`);
              } else {
                console.warn("⚠️  Subscription price not found - seller approved but subscription not created");
              }
            }
          }
        } catch (subscriptionError) {
          console.error("Error creating subscription for approved seller:", subscriptionError);
          // Don't fail the application approval if subscription creation fails
        }
      }
      
      res.json(application);
    } catch (error) {
      console.error("Error updating seller application:", error);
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
      let sellerId: string;
      
      // Admin users can create products directly, others need approved seller account
      if (userData.role === 'admin') {
        // For admin users, try to find their seller account or create one if needed
        let seller = await storage.getSellerByEmail(userData.email);
        if (!seller) {
          // Create a seller account for the admin user
          seller = await storage.createSeller({
            userId: userData.id,
            name: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || userData.email,
            email: userData.email,
            bio: "Platform Administrator",
            status: 'approved' // Auto-approve for admin
          });
        }
        sellerId = seller.id;
      } else {
        // Non-admin users need approved seller account
        const seller = await storage.getSellerByEmail(userData.email);
        if (!seller || seller.status !== 'approved') {
          return res.status(403).json({ 
            message: "Approved seller account required. Please apply to become a seller first." 
          });
        }
        sellerId = seller.id;
      }
      
      const validation = insertProductSchema.safeParse({
        ...req.body,
        sellerId
      });
      
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid product data" });
      }

      const product = await storage.createProduct(validation.data);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Update product
  app.patch("/api/products/:id", isAuthenticated, requireContentProvider, async (req, res) => {
    try {
      const userData = (req as any).userData;
      const productId = req.params.id;
      
      // Get the product first to check ownership
      const existingProduct = await storage.getProduct(productId);
      if (!existingProduct) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Check if user owns this product or is admin
      if (userData.role !== 'admin') {
        const seller = await storage.getSellerByEmail(userData.email);
        if (!seller || existingProduct.sellerId !== seller.id) {
          return res.status(403).json({ message: "Not authorized to update this product" });
        }
      }
      
      const validation = insertProductSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid product data" });
      }

      // Ensure images is properly typed as string[] if present
      const updateData: any = { ...validation.data };
      if (updateData.images && Array.isArray(updateData.images)) {
        updateData.images = [...updateData.images] as string[];
      }

      const updatedProduct = await storage.updateProduct(productId, updateData);
      res.json(updatedProduct);
    } catch (error) {
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  // Delete product
  app.delete("/api/products/:id", isAuthenticated, requireContentProvider, async (req, res) => {
    try {
      const userData = (req as any).userData;
      const productId = req.params.id;
      
      // Get the product first to check ownership
      const existingProduct = await storage.getProduct(productId);
      if (!existingProduct) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Check if user owns this product or is admin
      if (userData.role !== 'admin') {
        const seller = await storage.getSellerByEmail(userData.email);
        if (!seller || existingProduct.sellerId !== seller.id) {
          return res.status(403).json({ message: "Not authorized to delete this product" });
        }
      }

      await storage.deleteProduct(productId);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Admin: Update store status
  app.patch("/api/admin/sellers/:id/status", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const sellerId = req.params.id;
      const { status } = req.body;
      
      if (!["pending", "approved", "suspended", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const updatedSeller = await storage.updateSeller(sellerId, { status });
      
      if (!updatedSeller) {
        return res.status(404).json({ message: "Store not found" });
      }
      
      res.json(updatedSeller);
    } catch (error) {
      console.error("Error updating store status:", error);
      res.status(500).json({ message: "Failed to update store status" });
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

  // Fee Calculation API Routes
  
  // Calculate platform fee for a seller and amount
  app.post("/api/fees/calculate", async (req, res) => {
    try {
      const { sellerId, orderAmount } = req.body;
      
      if (!sellerId || !orderAmount) {
        return res.status(400).json({ message: "sellerId and orderAmount are required" });
      }
      
      const feeBreakdown = await calculatePlatformFee(sellerId, orderAmount);
      res.json({
        orderAmount: feeBreakdown.orderAmount.toString(),
        feeRate: feeBreakdown.feeRate,
        platformFee: feeBreakdown.platformFee.toString(),
        sellerAmount: feeBreakdown.sellerAmount.toString()
      });
    } catch (error) {
      console.error("Error calculating platform fee:", error);
      res.status(500).json({ message: "Failed to calculate platform fee" });
    }
  });
  
  // Get sales statistics for a seller
  app.get("/api/sellers/:id/stats", async (req, res) => {
    try {
      const sellerId = req.params.id;
      const stats = await getSalesStats(sellerId);
      
      res.json({
        sellerId: stats.sellerId,
        salesCount: stats.salesCount,
        totalEarnings: stats.totalEarnings.toString(),
        currentFeeRate: stats.currentFeeRate,
        salesUntilNextTier: stats.salesUntilNextTier
      });
    } catch (error) {
      console.error("Error fetching seller stats:", error);
      res.status(500).json({ message: "Failed to fetch seller stats" });
    }
  });
  
  // Get fee rate preview for a seller
  app.get("/api/sellers/:id/fee-preview", async (req, res) => {
    try {
      const sellerId = req.params.id;
      const preview = await getFeeRatePreview(sellerId);
      
      res.json(preview);
    } catch (error) {
      console.error("Error fetching fee preview:", error);
      res.status(500).json({ message: "Failed to fetch fee preview" });
    }
  });
  
  // Create order with calculated fees
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      
      // Validate required fields
      const requiredFields = ['sellerId', 'totalAmount', 'paymentMethod'];
      const missingFields = requiredFields.filter(field => !orderData[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          message: `Missing required fields: ${missingFields.join(', ')}` 
        });
      }
      
      const order = await createOrderWithFees(orderData);
      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });
  
  // Process sale completion (update seller stats)
  app.post("/api/orders/:id/complete", async (req, res) => {
    try {
      const orderId = req.params.id;
      
      await processSaleCompletion(orderId);
      res.json({ success: true, message: "Sale completion processed successfully" });
    } catch (error) {
      console.error("Error processing sale completion:", error);
      res.status(500).json({ message: "Failed to process sale completion" });
    }
  });
  
  // Simulate fees for multiple sales (useful for projections)
  app.post("/api/fees/simulate", async (req, res) => {
    try {
      const { sellerId, saleAmounts } = req.body;
      
      if (!sellerId || !Array.isArray(saleAmounts)) {
        return res.status(400).json({ 
          message: "sellerId and saleAmounts array are required" 
        });
      }
      
      const simulation = await simulateFeesForSales(sellerId, saleAmounts);
      
      // Convert Decimal objects to strings for JSON response
      const formattedSimulation = simulation.map(sale => ({
        saleNumber: sale.saleNumber,
        amount: sale.amount.toString(),
        feeRate: sale.feeRate,
        platformFee: sale.platformFee.toString(),
        sellerAmount: sale.sellerAmount.toString()
      }));
      
      res.json(formattedSimulation);
    } catch (error) {
      console.error("Error simulating fees:", error);
      res.status(500).json({ message: "Failed to simulate fees" });
    }
  });

  // Crypto payment endpoints
  
  // Create crypto payment
  app.post("/api/crypto/create-payment", async (req, res) => {
    try {
      const { orderId, priceAmount, priceCurrency = "USD", payCurrency } = req.body;

      if (!orderId || !priceAmount || !payCurrency) {
        return res.status(400).json({ 
          message: "orderId, priceAmount, and payCurrency are required" 
        });
      }

      // Create payment request to NOWPayments
      const paymentData = {
        price_amount: priceAmount,
        price_currency: priceCurrency,
        pay_currency: payCurrency,
        order_id: orderId,
        order_description: `Order ${orderId} - Maison Racette`,
        ipn_callback_url: `${process.env.REPL_URL || 'http://localhost:5000'}/api/crypto/ipn`,
        success_url: `${process.env.REPL_URL || 'http://localhost:5000'}/checkout/success`,
        cancel_url: `${process.env.REPL_URL || 'http://localhost:5000'}/checkout/cancel`
      };

      const response = await fetch('https://api.nowpayments.io/v1/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.NOWPAYMENTS_API_KEY || ''
        },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('NOWPayments API error:', errorText);
        return res.status(500).json({ message: "Failed to create crypto payment" });
      }

      const payment = await response.json();

      // Update order with crypto payment details
      await storage.updateOrder(orderId, {
        cryptoTransactionId: payment.payment_id,
        cryptoPaymentAddress: payment.pay_address,
        cryptoCurrency: payment.pay_currency,
        cryptoAmount: payment.pay_amount,
        cryptoNetworkFee: payment.network_fee || "0",
        cryptoExchangeRate: (payment.price_amount / payment.pay_amount).toString(),
        paymentStatus: "pending"
      });

      res.json({
        paymentId: payment.payment_id,
        payAddress: payment.pay_address,
        payCurrency: payment.pay_currency,
        payAmount: payment.pay_amount,
        priceAmount: payment.price_amount,
        networkFee: payment.network_fee,
        validUntil: payment.valid_until
      });
    } catch (error) {
      console.error("Error creating crypto payment:", error);
      res.status(500).json({ message: "Failed to create crypto payment" });
    }
  });

  // Get payment status
  app.get("/api/crypto/payment-status/:paymentId", async (req, res) => {
    try {
      const { paymentId } = req.params;

      const response = await fetch(`https://api.nowpayments.io/v1/payment/${paymentId}`, {
        headers: {
          'x-api-key': process.env.NOWPAYMENTS_API_KEY || ''
        }
      });

      if (!response.ok) {
        return res.status(404).json({ message: "Payment not found" });
      }

      const payment = await response.json();
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment status:", error);
      res.status(500).json({ message: "Failed to fetch payment status" });
    }
  });

  // IPN (Instant Payment Notification) webhook
  app.post("/api/crypto/ipn", async (req, res) => {
    try {
      const ipnData = req.body;
      
      // Verify IPN authenticity
      const hmacSignature = req.headers['x-nowpayments-sig'];
      if (!hmacSignature) {
        return res.status(400).json({ message: "Missing signature" });
      }

      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha512', process.env.NOWPAYMENTS_IPN_SECRET)
        .update(JSON.stringify(ipnData))
        .digest('hex');

      if (hmacSignature !== expectedSignature) {
        console.warn('Invalid IPN signature:', { received: hmacSignature, expected: expectedSignature });
        return res.status(400).json({ message: "Invalid signature" });
      }

      // Store IPN notification
      const notification = await storage.createCryptoPaymentNotification({
        orderId: ipnData.order_id,
        paymentId: ipnData.payment_id,
        paymentStatus: ipnData.payment_status,
        actuallyPaid: ipnData.actually_paid?.toString() || "0",
        payCurrency: ipnData.pay_currency,
        priceAmount: ipnData.price_amount?.toString() || "0",
        priceCurrency: ipnData.price_currency || "USD",
        payAmount: ipnData.pay_amount?.toString() || "0",
        networkFee: ipnData.network_fee?.toString() || "0",
        txnId: ipnData.txn_id,
        ipnCallbackData: ipnData,
        isVerified: true
      });

      // Update order status based on payment status
      if (ipnData.payment_status === 'finished') {
        await storage.updateOrder(ipnData.order_id, {
          paymentStatus: 'completed',
          updatedAt: new Date()
        });
        
        // Process sale completion for fee calculation
        await processSaleCompletion(ipnData.order_id);
      } else if (['failed', 'refunded', 'expired'].includes(ipnData.payment_status)) {
        await storage.updateOrder(ipnData.order_id, {
          paymentStatus: 'failed',
          updatedAt: new Date()
        });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error processing crypto IPN:", error);
      res.status(500).json({ message: "Failed to process IPN" });
    }
  });

  // Get available cryptocurrencies
  app.get("/api/crypto/currencies", async (req, res) => {
    try {
      const response = await fetch('https://api.nowpayments.io/v1/currencies', {
        headers: {
          'x-api-key': process.env.NOWPAYMENTS_API_KEY || ''
        }
      });

      if (!response.ok) {
        return res.status(500).json({ message: "Failed to fetch currencies" });
      }

      const data = await response.json();
      
      // Filter to popular cryptocurrencies for better UX
      const popularCryptos = ['btc', 'eth', 'usdc', 'usdt', 'bnb', 'ltc', 'doge', 'ada', 'sol', 'matic'];
      const filteredCurrencies = data.currencies?.filter((currency: string) => 
        popularCryptos.includes(currency.toLowerCase())
      ) || [];

      res.json({ currencies: filteredCurrencies });
    } catch (error) {
      console.error("Error fetching crypto currencies:", error);
      res.status(500).json({ message: "Failed to fetch crypto currencies" });
    }
  });

  // Get minimum payment amount for a currency
  app.get("/api/crypto/minimum/:currency", async (req, res) => {
    try {
      const { currency } = req.params;

      const response = await fetch(`https://api.nowpayments.io/v1/min-amount?currency_from=${currency}&currency_to=usd`, {
        headers: {
          'x-api-key': process.env.NOWPAYMENTS_API_KEY || ''
        }
      });

      if (!response.ok) {
        return res.status(500).json({ message: "Failed to fetch minimum amount" });
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Error fetching minimum amount:", error);
      res.status(500).json({ message: "Failed to fetch minimum amount" });
    }
  });

  // Image management routes
  app.post("/api/images/upload", isAuthenticated, upload.array('images', 10), async (req: any, res) => {
    try {
      const user = (req as any).userData;
      const files = req.files as Express.Multer.File[];
      
      // Check if files were uploaded
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedImages = [];

      for (const file of files) {
        // Generate unique filename
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2);
        const fileExtension = file.originalname.split('.').pop();
        const filename = `${timestamp}-${randomSuffix}.${fileExtension}`;
        
        // For now, we'll use a placeholder URL - you'll need to implement actual object storage upload
        const imageUrl = `/uploads/${filename}`;

        // Save image metadata to database
        const imageData = {
          userId: user.id,
          filename: filename,
          originalName: file.originalname,
          url: imageUrl,
          size: file.size,
          mimeType: file.mimetype,
          width: null, // You can add image dimension detection later
          height: null
        };

        const savedImage = await storage.createImage(imageData);
        uploadedImages.push(savedImage);
      }

      res.json({ 
        message: "Images uploaded successfully",
        images: uploadedImages 
      });
    } catch (error: any) {
      console.error("Error uploading images:", error);
      res.status(500).json({ error: "Failed to upload images: " + error.message });
    }
  });

  // Get images for authenticated user
  app.get("/api/images", isAuthenticated, async (req: any, res) => {
    try {
      const user = (req as any).userData;
      const images = await storage.getImagesByUserId(user.id);
      res.json(images);
    } catch (error: any) {
      console.error("Error fetching images:", error);
      res.status(500).json({ error: "Failed to fetch images: " + error.message });
    }
  });

  // Delete image
  app.delete("/api/images/:id", isAuthenticated, async (req: any, res) => {
    try {
      const user = (req as any).userData;
      const { id } = req.params;

      // Check if image exists and belongs to user
      const image = await storage.getImageById(id);
      if (!image) {
        return res.status(404).json({ error: "Image not found" });
      }

      if (image.userId !== user.id) {
        return res.status(403).json({ error: "Unauthorized to delete this image" });
      }

      // Delete from database
      await storage.deleteImage(id);

      // TODO: Delete from object storage as well

      res.json({ message: "Image deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting image:", error);
      res.status(500).json({ error: "Failed to delete image: " + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
