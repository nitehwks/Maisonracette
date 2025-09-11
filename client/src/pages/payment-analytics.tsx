import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, BarChart3, CreditCard, DollarSign, TrendingUp, AlertCircle, Activity, Users, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

interface AnalyticsData {
  totalRevenue: string;
  totalTransactions: number;
  activeSubscriptions: number;
  totalSubscriptionRevenue: string;
  monthlyRevenue: { month: string; revenue: number }[];
  growthMetrics: {
    revenueGrowth: number;
    transactionGrowth: number;
    subscriptionGrowth: number;
    trend: 'up' | 'down' | 'stable';
  };
  feeStructure: {
    first5Sales: string;
    sales6Plus: string;
    monthlySubscription: string;
  };
}

interface TopSeller {
  id: string;
  name: string;
  email: string;
  status: string;
  totalSales: number;
  totalRevenue: string;
  platformFees: string;
}

interface TimeSeriesData {
  date: string;
  transactions: number;
  revenue: number;
  volume: number;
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

  // Fetch top sellers with real performance data
  const { data: topSellers = [] } = useQuery<TopSeller[]>({
    queryKey: ["/api/admin/analytics/top-sellers"],
    enabled: user?.role === 'admin',
  });

  // Fetch time series data for charts
  const { data: timeSeriesData = [] } = useQuery<TimeSeriesData[]>({
    queryKey: ["/api/admin/analytics/timeseries"],
    enabled: user?.role === 'admin',
  });

  // Use real growth metrics from backend
  const growthMetrics = analytics?.growthMetrics || {
    revenueGrowth: 0,
    transactionGrowth: 0,
    subscriptionGrowth: 0,
    trend: 'stable' as const
  };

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

        {/* Growth Metrics Banner */}
        <Card className="mb-6">
          <CardContent className="py-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  growthMetrics.trend === 'up' ? 'bg-green-100 text-green-600' :
                  growthMetrics.trend === 'down' ? 'bg-red-100 text-red-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  {growthMetrics.trend === 'up' ? <ArrowUpRight className="h-5 w-5" /> :
                   growthMetrics.trend === 'down' ? <ArrowDownRight className="h-5 w-5" /> :
                   <TrendingUp className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Revenue Growth</p>
                  <p className="text-xl font-bold">{growthMetrics.revenueGrowth > 0 ? '+' : ''}{growthMetrics.revenueGrowth}%</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Transaction Growth</p>
                  <p className="text-xl font-bold">{growthMetrics.transactionGrowth > 0 ? '+' : ''}{growthMetrics.transactionGrowth}%</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Subscription Growth</p>
                  <p className="text-xl font-bold">+{growthMetrics.subscriptionGrowth}%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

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

        {/* Revenue Trend Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Revenue Trend (Last 6 Months)
              </CardTitle>
              <CardDescription>Monthly revenue from platform fees</CardDescription>
            </CardHeader>
            <CardContent>
              {analytics?.monthlyRevenue && analytics.monthlyRevenue.length > 0 ? (
                <ChartContainer config={{
                  revenue: {
                    label: "Revenue",
                    color: "hsl(var(--chart-1))",
                  },
                }}>
                  <AreaChart data={analytics.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="month" 
                      tickFormatter={(value) => new Date(value + '-01').toLocaleDateString('en-US', { month: 'short' })}
                    />
                    <YAxis tickFormatter={(value) => `$${value}`} />
                    <ChartTooltip 
                      content={<ChartTooltipContent />}
                      labelFormatter={(value) => new Date(value + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="var(--color-revenue)" 
                      fill="var(--color-revenue)" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                    <p>No revenue data available</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Transaction Volume
              </CardTitle>
              <CardDescription>Daily transaction patterns</CardDescription>
            </CardHeader>
            <CardContent>
              {timeSeriesData.length > 0 ? (
                <ChartContainer config={{
                  transactions: {
                    label: "Transactions",
                    color: "hsl(var(--chart-2))",
                  },
                }}>
                  <LineChart data={timeSeriesData.slice(-14)}> {/* Last 14 days */}
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis />
                    <ChartTooltip 
                      content={<ChartTooltipContent />}
                      labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="transactions" 
                      stroke="var(--color-transactions)" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ChartContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <Activity className="h-12 w-12 mx-auto mb-2" />
                    <p>No transaction data available</p>
                  </div>
                </div>
              )}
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

        {/* Top Sellers and Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Top Performers
              </CardTitle>
              <CardDescription>Highest earning sellers this month</CardDescription>
            </CardHeader>
            <CardContent>
              {topSellers.length > 0 ? (
                <div className="space-y-4">
                  {topSellers.slice(0, 5).map((seller, index) => (
                    <div key={seller.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                          #{index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{seller.name}</p>
                          <p className="text-sm text-gray-500">{seller.totalSales} sales</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${seller.totalRevenue}</p>
                        <Badge variant={seller.status === 'approved' ? 'default' : 'secondary'}>
                          {seller.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">No Active Sellers</h3>
                  <p className="text-gray-500">Seller performance data will appear here once sales are made.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Fee Distribution
              </CardTitle>
              <CardDescription>Platform fee breakdown by tier</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{
                tier1: {
                  label: "First 5 Sales (10%)",
                  color: "hsl(var(--chart-1))",
                },
                tier2: {
                  label: "Sales 6+ (20%)",
                  color: "hsl(var(--chart-2))",
                },
              }}>
                <PieChart>
                  <Pie
                    data={[
                      { 
                        name: "First 5 Sales (10%)", 
                        value: transactions.filter(t => parseFloat(t.feeRate) === 10).length || 30, 
                        fill: "var(--color-tier1)" 
                      },
                      { 
                        name: "Sales 6+ (20%)", 
                        value: transactions.filter(t => parseFloat(t.feeRate) === 20).length || 70, 
                        fill: "var(--color-tier2)" 
                      }
                    ]}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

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