import { storage } from "../storage";
import { InsertOrder, InsertOrderItem, InsertPlatformFee, Order, OrderItem, Seller } from "@shared/schema";
import { Decimal } from "decimal.js";

// Constants for fee calculation
const INITIAL_FEE_RATE = 10; // 10% for first 5 sales
const STANDARD_FEE_RATE = 20; // 20% for sales after 5th
const INITIAL_SALES_THRESHOLD = 5; // First 5 sales get lower fee

export interface FeeBreakdown {
  orderAmount: Decimal;
  feeRate: number;
  platformFee: Decimal;
  sellerAmount: Decimal;
}

export interface OrderWithFeesData {
  userId?: string;
  sellerId: string;
  totalAmount: string;
  paymentMethod: string;
  items: Array<{
    productId: string;
    quantity: number;
    price: string;
  }>;
  stripePaymentIntentId?: string;
  paypalOrderId?: string;
  cryptoTransactionId?: string;
}

export interface SalesStats {
  sellerId: string;
  salesCount: number;
  totalEarnings: Decimal;
  currentFeeRate: number;
  salesUntilNextTier: number;
}

/**
 * Calculate platform fee based on seller's sales history
 * @param sellerId - The seller's ID
 * @param orderAmount - The total order amount as string or Decimal
 * @returns Promise<FeeBreakdown> - Breakdown of fees and amounts
 */
export async function calculatePlatformFee(
  sellerId: string, 
  orderAmount: string | Decimal
): Promise<FeeBreakdown> {
  // Convert order amount to Decimal for precise calculations
  const amount = new Decimal(orderAmount);
  
  // Get seller's current sales count
  const seller = await storage.getSeller(sellerId);
  if (!seller) {
    throw new Error(`Seller with ID ${sellerId} not found`);
  }
  
  // Determine fee rate based on sales count (default to 0 if null)
  const salesCount = seller.salesCount ?? 0;
  const feeRate = salesCount < INITIAL_SALES_THRESHOLD 
    ? INITIAL_FEE_RATE 
    : STANDARD_FEE_RATE;
  
  // Calculate platform fee (percentage of total amount)
  const platformFee = amount.mul(feeRate).div(100);
  
  // Calculate seller's net amount (total - platform fee)
  const sellerAmount = amount.sub(platformFee);
  
  return {
    orderAmount: amount,
    feeRate,
    platformFee,
    sellerAmount
  };
}

/**
 * Create an order with calculated platform fees
 * @param orderData - Order creation data
 * @returns Promise<Order> - Created order with fee breakdown
 */
export async function createOrderWithFees(orderData: OrderWithFeesData): Promise<Order> {
  // Calculate fees based on seller's current sales count
  const feeBreakdown = await calculatePlatformFee(orderData.sellerId, orderData.totalAmount);
  
  // Prepare order data with fee information
  const insertOrderData: InsertOrder = {
    userId: orderData.userId || null,
    sellerId: orderData.sellerId,
    totalAmount: feeBreakdown.orderAmount.toString(),
    platformFee: feeBreakdown.platformFee.toString(),
    sellerAmount: feeBreakdown.sellerAmount.toString(),
    paymentMethod: orderData.paymentMethod,
    paymentStatus: "pending",
    stripePaymentIntentId: orderData.stripePaymentIntentId || null,
    paypalOrderId: orderData.paypalOrderId || null,
    cryptoTransactionId: orderData.cryptoTransactionId || null
  };
  
  // Create the order
  const order = await storage.createOrder(insertOrderData);
  
  // Create order items
  if (orderData.items && orderData.items.length > 0) {
    const orderItemsData: InsertOrderItem[] = orderData.items.map(item => ({
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      price: item.price
    }));
    
    await storage.createOrderItems(orderItemsData);
  }
  
  // Create platform fee record
  const platformFeeData: InsertPlatformFee = {
    orderId: order.id,
    amount: feeBreakdown.platformFee.toString(),
    feeRate: feeBreakdown.feeRate.toString(),
    status: "pending"
  };
  
  await storage.createPlatformFee(platformFeeData);
  
  return order;
}

/**
 * Process sale completion - update seller stats after successful payment
 * @param orderId - The completed order ID
 * @returns Promise<void>
 */
export async function processSaleCompletion(orderId: string): Promise<void> {
  // Get the order details
  const order = await storage.getOrder(orderId);
  if (!order) {
    throw new Error(`Order with ID ${orderId} not found`);
  }
  
  // Get current seller data
  const seller = await storage.getSeller(order.sellerId!);
  if (!seller) {
    throw new Error(`Seller with ID ${order.sellerId} not found`);
  }
  
  // Calculate new statistics
  const newSalesCount = (seller.salesCount ?? 0) + 1;
  const currentEarnings = new Decimal(seller.totalEarnings || "0");
  const orderSellerAmount = new Decimal(order.sellerAmount);
  const newTotalEarnings = currentEarnings.add(orderSellerAmount);
  
  // Update seller statistics  
  if (!seller.id) {
    throw new Error(`Invalid seller data: missing ID`);
  }
  
  await storage.updateSeller(seller.id, {
    salesCount: newSalesCount,
    totalEarnings: newTotalEarnings.toString()
  });
  
  // Update order payment status to completed
  await storage.updateOrder(orderId, {
    paymentStatus: "completed"
  });
  
  // Update platform fee status to collected
  await storage.updatePlatformFeeByOrderId(orderId, {
    status: "collected"
  });
}

/**
 * Get sales statistics for a seller
 * @param sellerId - The seller's ID
 * @returns Promise<SalesStats> - Seller's sales statistics
 */
export async function getSalesStats(sellerId: string): Promise<SalesStats> {
  const seller = await storage.getSeller(sellerId);
  if (!seller) {
    throw new Error(`Seller with ID ${sellerId} not found`);
  }
  
  const salesCount = seller.salesCount ?? 0;
  const totalEarnings = new Decimal(seller.totalEarnings || "0");
  
  // Determine current fee rate
  const currentFeeRate = salesCount < INITIAL_SALES_THRESHOLD 
    ? INITIAL_FEE_RATE 
    : STANDARD_FEE_RATE;
  
  // Calculate sales until next tier (only relevant if still in initial tier)
  const salesUntilNextTier = salesCount < INITIAL_SALES_THRESHOLD 
    ? INITIAL_SALES_THRESHOLD - salesCount 
    : 0;
  
  return {
    sellerId: seller.id,
    salesCount,
    totalEarnings,
    currentFeeRate,
    salesUntilNextTier
  };
}

/**
 * Get fee rate preview for a seller (useful for display purposes)
 * @param sellerId - The seller's ID
 * @returns Promise<{currentRate: number, nextRate: number | null, salesUntilNextTier: number}>
 */
export async function getFeeRatePreview(sellerId: string): Promise<{
  currentRate: number;
  nextRate: number | null;
  salesUntilNextTier: number;
}> {
  const stats = await getSalesStats(sellerId);
  
  return {
    currentRate: stats.currentFeeRate,
    nextRate: stats.salesCount < INITIAL_SALES_THRESHOLD ? STANDARD_FEE_RATE : null,
    salesUntilNextTier: stats.salesUntilNextTier
  };
}

/**
 * Simulate fee calculation for multiple sales (useful for testing or projections)
 * @param sellerId - The seller's ID
 * @param saleAmounts - Array of sale amounts to simulate
 * @returns Promise<Array<{saleNumber: number, amount: Decimal, feeRate: number, platformFee: Decimal, sellerAmount: Decimal}>>
 */
export async function simulateFeesForSales(
  sellerId: string, 
  saleAmounts: (string | number)[]
): Promise<Array<{
  saleNumber: number;
  amount: Decimal;
  feeRate: number;
  platformFee: Decimal;
  sellerAmount: Decimal;
}>> {
  const seller = await storage.getSeller(sellerId);
  if (!seller) {
    throw new Error(`Seller with ID ${sellerId} not found`);
  }
  
  let currentSalesCount = seller.salesCount ?? 0;
  const results = [];
  
  for (let i = 0; i < saleAmounts.length; i++) {
    const amount = new Decimal(saleAmounts[i]);
    const feeRate = currentSalesCount < INITIAL_SALES_THRESHOLD 
      ? INITIAL_FEE_RATE 
      : STANDARD_FEE_RATE;
    
    const platformFee = amount.mul(feeRate).div(100);
    const sellerAmount = amount.sub(platformFee);
    
    results.push({
      saleNumber: currentSalesCount + 1,
      amount,
      feeRate,
      platformFee,
      sellerAmount
    });
    
    currentSalesCount++;
  }
  
  return results;
}