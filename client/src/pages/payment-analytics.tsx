import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, BarChart3, CreditCard, DollarSign, TrendingUp, AlertCircle, Activity, Users } from "lucide-react";

interface AnalyticsData {
  totalRevenue: string;
  totalTransactions: number;
  activeSubscriptions: number;
  totalSubscriptionRevenue: string;
  monthlyRevenue: { month: string; revenue: number }[];
  feeStructure: {
    first5Sales: string;
    sales6Plus: string;
    monthlySubscription: string;
  };
}

interface Transaction {
  id: string;
  sellerId: string;
  orderAmount: string;
  platformFee: string;
  sellerAmount: string;
  feeRate: string;
  createdAt: string;
}

export default function PaymentAnalytics() {
  const { user } = useAuth();

  // Fetch analytics overview
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useQuery<AnalyticsData>({
    queryKey: ["/api/admin/analytics/overview"],
    enabled: user?.role === 'admin',
  });

  // Fetch recent transactions
  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/admin/analytics/transactions"],
    enabled: user?.role === 'admin',
  });

  const formatCurrency = (amount: string | number) => {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Check admin access
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-600 mb-4">Access Denied</h2>
            <p className="text-gray-600">Only administrators can access payment analytics.</p>
            <Link href="/dashboard">
              <Button className="mt-4" data-testid="button-back-dashboard">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (analyticsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <div className="text-navy-800">Loading analytics...</div>
      </div>
    );
  }

  if (analyticsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-600 mb-4">Error Loading Data</h2>
            <p className="text-gray-600">Failed to load analytics data. Please try again.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button asChild variant="outline" size="sm" data-testid="button-back-settings">
              <Link href="/account-settings">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Settings
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-navy-800 flex items-center" data-testid="heading-payment-analytics">
                <BarChart3 className="h-8 w-8 mr-3" />
                Payment Analytics
              </h1>
              <p className="text-gray-600 mt-2">Monitor transaction data and payment insights</p>
            </div>
          </div>
        </div>

        {/* Analytics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-revenue">
                {analytics ? formatCurrency(analytics.totalRevenue) : '$0.00'}
              </div>
              <p className="text-xs text-muted-foreground">Platform fees collected</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transactions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-transactions">
                {analytics?.totalTransactions || 0}
              </div>
              <p className="text-xs text-muted-foreground">Total completed</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-active-subscriptions">
                {analytics?.activeSubscriptions || 0}
              </div>
              <p className="text-xs text-muted-foreground">Monthly subscriptions</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subscription Revenue</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-subscription-revenue">
                {analytics ? formatCurrency(analytics.totalSubscriptionRevenue) : '$0.00'}
              </div>
              <p className="text-xs text-muted-foreground">Monthly recurring</p>
            </CardContent>
          </Card>
        </div>

        {/* Fee Structure */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Fee Structure
            </CardTitle>
            <CardDescription>Current platform fee configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-700">First 5 Sales</h4>
                <p className="text-2xl font-bold text-blue-600">{analytics?.feeStructure.first5Sales || '10%'}</p>
                <p className="text-sm text-blue-600">Platform fee</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-700">Sales 6+</h4>
                <p className="text-2xl font-bold text-green-600">{analytics?.feeStructure.sales6Plus || '20%'}</p>
                <p className="text-sm text-green-600">Platform fee</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-medium text-purple-700">Monthly Subscription</h4>
                <p className="text-2xl font-bold text-purple-600">{analytics?.feeStructure.monthlySubscription || '$15.00'}</p>
                <p className="text-sm text-purple-600">Per store/month</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Recent Transactions
              </div>
              <Badge variant="outline" data-testid="text-transaction-count">
                {transactions.length} transactions
              </Badge>
            </CardTitle>
            <CardDescription>Latest platform fee transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <div className="text-center py-8 text-gray-500">Loading transactions...</div>
            ) : transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.slice(0, 10).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`transaction-${transaction.id}`}>
                    <div>
                      <p className="font-medium" data-testid={`text-order-amount-${transaction.id}`}>
                        Order: {formatCurrency(transaction.orderAmount)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(transaction.createdAt)} • Rate: {transaction.feeRate}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600" data-testid={`text-platform-fee-${transaction.id}`}>
                        +{formatCurrency(transaction.platformFee)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Seller: {formatCurrency(transaction.sellerAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">No Transactions Yet</h3>
                <p className="text-gray-500">Transaction data will appear here once payments are processed.</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Action Buttons */}
        <Card className="mt-6">
          <CardContent className="py-6">
            <div className="flex justify-center space-x-4">
              <Link href="/manage-stores">
                <Button data-testid="button-manage-stores">
                  Manage Stores
                </Button>
              </Link>
              <Link href="/manage-users">
                <Button variant="outline" data-testid="button-manage-users">
                  Manage Users
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" data-testid="button-dashboard">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}