import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  CreditCard, 
  Calendar, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Users,
  TrendingUp,
  Pause,
  Play,
  BarChart3
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";

interface StoreSubscription {
  id: string;
  sellerId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  subscriptionStatus: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  monthlyAmount: string;
  totalPaid: string;
  createdAt: string;
}

interface SubscriptionWithSeller extends StoreSubscription {
  seller: {
    id: string;
    name: string;
    email: string;
    status: string;
  };
}

export default function ManageSubscriptions() {
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // Fetch all store subscriptions (admin only)
  const { data: subscriptions = [], isLoading: subscriptionsLoading } = useQuery<SubscriptionWithSeller[]>({
    queryKey: ["/api/admin/subscriptions"],
    enabled: user?.role === 'admin',
  });

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const response = await fetch(`/api/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to cancel subscription');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription Canceled",
        description: "The subscription will be canceled at the end of the current period.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscriptions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Show loading while auth is checking
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <div className="text-gray-500">Loading...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show access denied only after auth has loaded and user is not admin
  if (!authLoading && user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-4">Access Denied</h2>
            <p className="text-gray-600">Only administrators can access subscription management.</p>
            <Link href="/dashboard">
              <Button className="mt-4">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filter subscriptions by status
  const filteredSubscriptions = selectedStatus === "all" 
    ? subscriptions 
    : subscriptions.filter(sub => sub.subscriptionStatus === selectedStatus);

  // Calculate subscription statistics
  const stats = {
    total: subscriptions.length,
    active: subscriptions.filter(s => s.subscriptionStatus === 'active').length,
    trialing: subscriptions.filter(s => s.subscriptionStatus === 'trialing').length,
    pastDue: subscriptions.filter(s => s.subscriptionStatus === 'past_due').length,
    canceled: subscriptions.filter(s => s.subscriptionStatus === 'canceled').length,
    totalRevenue: subscriptions.reduce((sum, s) => sum + parseFloat(s.totalPaid || '0'), 0).toFixed(2),
    monthlyRecurring: subscriptions
      .filter(s => ['active', 'trialing'].includes(s.subscriptionStatus))
      .reduce((sum, s) => sum + parseFloat(s.monthlyAmount || '0'), 0).toFixed(2)
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'trialing': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'past_due': return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case 'canceled': return <Pause className="h-4 w-4 text-red-600" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'trialing': return 'secondary';
      case 'past_due': return 'destructive';
      case 'canceled': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-navy-800" data-testid="heading-manage-subscriptions">
              Manage Store Subscriptions
            </h1>
            <p className="text-gray-600 mt-2">
              Monitor and manage all store billing subscriptions
            </p>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" data-testid="button-back-dashboard">
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Subscription Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-burgundy-600" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-navy-800" data-testid="text-total-subscriptions">
                    {stats.total}
                  </div>
                  <p className="text-sm text-gray-600">Total Subscriptions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-navy-800" data-testid="text-active-subscriptions">
                    {stats.active}
                  </div>
                  <p className="text-sm text-gray-600">Active Subscriptions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-navy-800" data-testid="text-monthly-recurring">
                    ${stats.monthlyRecurring}
                  </div>
                  <p className="text-sm text-gray-600">Monthly Recurring</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-burgundy-600" />
                <div className="ml-4">
                  <div className="text-2xl font-bold text-navy-800" data-testid="text-total-revenue">
                    ${stats.totalRevenue}
                  </div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Filter */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filter Subscriptions</CardTitle>
            <CardDescription>
              Filter subscriptions by their current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-64" data-testid="select-subscription-status">
                  <SelectValue placeholder="Filter by status..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subscriptions ({stats.total})</SelectItem>
                  <SelectItem value="active">Active ({stats.active})</SelectItem>
                  <SelectItem value="trialing">Free Trial ({stats.trialing})</SelectItem>
                  <SelectItem value="past_due">Past Due ({stats.pastDue})</SelectItem>
                  <SelectItem value="canceled">Canceled ({stats.canceled})</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Subscriptions Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="h-6 w-6 mr-2" />
              Store Subscriptions
              {selectedStatus !== "all" && (
                <Badge variant="secondary" className="ml-2">
                  {selectedStatus} ({filteredSubscriptions.length})
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {filteredSubscriptions.length === 0 
                ? "No subscriptions found matching the current filter" 
                : `Showing ${filteredSubscriptions.length} of ${subscriptions.length} subscriptions`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {subscriptionsLoading ? (
              <div className="text-center py-12">
                <div className="text-gray-500">Loading subscriptions...</div>
              </div>
            ) : filteredSubscriptions.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500">No subscriptions found</p>
                {selectedStatus !== "all" && (
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => setSelectedStatus("all")}
                  >
                    Show All Subscriptions
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Store</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Current Period</TableHead>
                      <TableHead>Trial End</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubscriptions.map((subscription) => (
                      <TableRow key={subscription.id} data-testid={`row-subscription-${subscription.id}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium" data-testid={`text-store-name-${subscription.id}`}>
                              {subscription.seller.name}
                            </div>
                            <div className="text-sm text-gray-600" data-testid={`text-store-email-${subscription.id}`}>
                              {subscription.seller.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={getStatusVariant(subscription.subscriptionStatus)}
                            className="flex items-center w-fit"
                            data-testid={`badge-status-${subscription.id}`}
                          >
                            {getStatusIcon(subscription.subscriptionStatus)}
                            <span className="ml-1 capitalize">
                              {subscription.subscriptionStatus === 'trialing' ? 'Free Trial' : subscription.subscriptionStatus}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium" data-testid={`text-amount-${subscription.id}`}>
                            ${subscription.monthlyAmount}/mo
                          </div>
                          <div className="text-sm text-gray-600">
                            Total: ${subscription.totalPaid}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div data-testid={`text-period-start-${subscription.id}`}>
                              <Calendar className="h-3 w-3 inline mr-1" />
                              {new Date(subscription.currentPeriodStart).toLocaleDateString()}
                            </div>
                            <div className="text-gray-600" data-testid={`text-period-end-${subscription.id}`}>
                              to {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {subscription.trialEnd ? (
                            <div className="text-sm" data-testid={`text-trial-end-${subscription.id}`}>
                              <Clock className="h-3 w-3 inline mr-1" />
                              {new Date(subscription.trialEnd).toLocaleDateString()}
                            </div>
                          ) : (
                            <span className="text-gray-400">No trial</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {!subscription.cancelAtPeriodEnd && 
                             ['active', 'trialing'].includes(subscription.subscriptionStatus) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => cancelSubscriptionMutation.mutate(subscription.id)}
                                disabled={cancelSubscriptionMutation.isPending}
                                data-testid={`button-cancel-${subscription.id}`}
                              >
                                Cancel
                              </Button>
                            )}
                            {subscription.cancelAtPeriodEnd && (
                              <Badge variant="outline" className="text-orange-600">
                                Ending Soon
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}