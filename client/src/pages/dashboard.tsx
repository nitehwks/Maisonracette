import { useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Settings, BarChart3, Users, Package, LogOut, CreditCard, Calendar, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import type { Seller, StoreSubscription } from "@shared/schema";

// Define subscription response type
interface SubscriptionResponse {
  subscription: StoreSubscription;
}

// Define subscription status type
type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid';

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isLoading, isAuthenticated } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access your dashboard.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <div className="text-navy-800">Loading your dashboard...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const isContentProvider = user?.role === "content_provider" || user?.role === "admin";
  const isAdmin = user?.role === "admin";

  // Get current user's seller account (secure endpoint)
  const { data: sellerAccount, isLoading: sellerLoading, error: sellerError } = useQuery<Seller>({
    queryKey: ['/api/sellers/me'],
    enabled: isContentProvider,
    retry: false // Don't retry if no seller account exists
  });
  
  // Get subscription data if user has a seller account
  const { data: subscriptionResponse, isLoading: subscriptionLoading, error: subscriptionError } = useQuery<SubscriptionResponse>({
    queryKey: ['/api/subscriptions/store', sellerAccount?.id],
    enabled: !!sellerAccount?.id,
    retry: false // Don't retry if no subscription exists
  });
  
  const subscription = subscriptionResponse?.subscription;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-navy-800" data-testid="heading-dashboard">
              Welcome back, {user?.firstName || 'Friend'}
            </h1>
            <p className="text-gray-600 mt-2">Manage your creative marketplace presence</p>
          </div>
          <Button 
            onClick={handleLogout} 
            variant="outline"
            data-testid="button-logout"
            className="bg-white hover:bg-gray-50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* User Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <div className="w-12 h-12 rounded-full bg-burgundy-100 flex items-center justify-center mr-4">
                {user?.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-12 h-12 rounded-full object-cover"
                    data-testid="img-profile"
                  />
                ) : (
                  <span className="text-burgundy-600 font-semibold text-lg">
                    {user?.firstName?.[0] || user?.email?.[0] || 'U'}
                  </span>
                )}
              </div>
              <div>
                <div data-testid="text-username">
                  {user?.firstName && user?.lastName ? 
                    `${user.firstName} ${user.lastName}` : 
                    user?.email
                  }
                </div>
                <div className="text-sm text-gray-600" data-testid="text-user-role">
                  {user?.role === "admin" ? "Administrator" : 
                   user?.role === "content_provider" ? "Content Provider" : "Member"}
                </div>
              </div>
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Content Management - Available to content providers and admins */}
          {isContentProvider && (
            <>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Upload className="h-5 w-5 mr-2 text-burgundy-600" />
                    Manage Images
                  </CardTitle>
                  <CardDescription>
                    Upload and organize your product images with drag-and-drop functionality
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full"
                    data-testid="button-manage-images"
                    onClick={() => toast({
                      title: "Coming Soon",
                      description: "Image management feature is coming soon!",
                    })}
                  >
                    Open Image Manager
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Package className="h-5 w-5 mr-2 text-burgundy-600" />
                    Manage Products
                  </CardTitle>
                  <CardDescription>
                    Create and edit your products, set pricing, and manage inventory
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full" data-testid="button-manage-products">
                    <Link href="/manage-products">
                      Manage Products
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2 text-burgundy-600" />
                    Analytics
                  </CardTitle>
                  <CardDescription>
                    View your sales performance and customer insights
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-analytics"
                    onClick={() => toast({
                      title: "Coming Soon",
                      description: "Analytics dashboard is coming soon!",
                    })}
                  >
                    View Analytics
                  </Button>
                </CardContent>
              </Card>

              {/* Store Subscription Billing */}
              {sellerAccount && (
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-store-billing">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CreditCard className="h-5 w-5 mr-2 text-burgundy-600" />
                      Store Billing
                    </CardTitle>
                    <CardDescription>
                      Manage your monthly store subscription ($15/month)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {subscriptionLoading ? (
                      <div className="text-sm text-gray-600" data-testid="text-subscription-loading">
                        <Clock className="h-4 w-4 inline mr-2 animate-spin" />
                        Loading subscription...
                      </div>
                    ) : subscription ? (
                      <div className="space-y-3" data-testid="container-subscription-active">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Status:</span>
                          <Badge
                            variant={
                              subscription.subscriptionStatus === 'active' ? 'default' :
                              subscription.subscriptionStatus === 'trialing' ? 'secondary' :
                              subscription.subscriptionStatus === 'past_due' ? 'destructive' :
                              'outline'
                            }
                            data-testid="badge-subscription-status"
                          >
                            {subscription.subscriptionStatus === 'trialing' && (
                              <CheckCircle className="h-3 w-3 mr-1" />
                            )}
                            {subscription.subscriptionStatus === 'trialing' ? 'Free Trial' :
                             subscription.subscriptionStatus === 'active' ? 'Active' :
                             subscription.subscriptionStatus === 'past_due' ? 'Past Due' :
                             subscription.subscriptionStatus}
                          </Badge>
                        </div>
                        
                        {subscription.trialEnd && subscription.subscriptionStatus === 'trialing' && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Trial ends:</span>
                            <span className="text-sm text-gray-600" data-testid="text-trial-end">
                              <Calendar className="h-3 w-3 inline mr-1" />
                              {new Date(subscription.trialEnd).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Monthly fee:</span>
                          <span className="text-sm font-semibold text-green-600" data-testid="text-monthly-fee">
                            ${subscription.monthlyAmount}
                          </span>
                        </div>
                        
                        {subscription.subscriptionStatus === 'active' && subscription.currentPeriodEnd && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Next billing:</span>
                            <span className="text-sm text-gray-600" data-testid="text-next-billing">
                              {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        
                        {subscription.cancelAtPeriodEnd && (
                          <div className="text-sm text-orange-600 font-medium" data-testid="text-cancellation-notice">
                            <AlertCircle className="h-3 w-3 inline mr-1" />
                            Subscription will cancel at period end
                          </div>
                        )}
                        
                        <Button 
                          variant="outline" 
                          className="w-full mt-4"
                          data-testid="button-manage-subscription"
                          onClick={() => toast({
                            title: "Coming Soon",
                            description: "Subscription management interface is coming soon!",
                          })}
                        >
                          Manage Subscription
                        </Button>
                      </div>
                    ) : (
                      /* Empty state for no subscription */
                      <div className="space-y-4" data-testid="container-subscription-empty">
                        <div className="text-center p-6 bg-cream-50 rounded-lg border-2 border-dashed border-cream-200">
                          <CreditCard className="h-12 w-12 mx-auto text-burgundy-300 mb-4" />
                          <h3 className="text-sm font-semibold text-navy-800 mb-2" data-testid="heading-no-subscription">
                            No Active Subscription
                          </h3>
                          <p className="text-xs text-gray-600 mb-4" data-testid="text-subscription-description">
                            Start your store subscription to unlock full marketplace access. Get your first month free!
                          </p>
                          
                          <div className="bg-white rounded-lg p-4 mb-4 border border-cream-200">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">Monthly subscription:</span>
                              <span className="text-lg font-bold text-burgundy-600" data-testid="text-subscription-price">$15.00</span>
                            </div>
                            <div className="flex items-center text-xs text-green-600 mb-2">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              <span data-testid="text-trial-offer">30-day free trial included</span>
                            </div>
                            <ul className="text-xs text-gray-600 space-y-1">
                              <li data-testid="text-feature-1">• Full marketplace access</li>
                              <li data-testid="text-feature-2">• Unlimited product listings</li>
                              <li data-testid="text-feature-3">• Customer analytics</li>
                              <li data-testid="text-feature-4">• Priority support</li>
                            </ul>
                          </div>
                          
                          <Button 
                            className="w-full bg-burgundy-600 hover:bg-burgundy-700"
                            data-testid="button-start-subscription"
                            onClick={() => toast({
                              title: "Coming Soon",
                              description: "Subscription setup is coming soon! You'll be able to start your free trial.",
                            })}
                          >
                            Start Free Trial
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
              
              {/* Show subscription setup for content providers without seller account */}
              {isContentProvider && !sellerLoading && !sellerAccount && (
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-seller-setup">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Upload className="h-5 w-5 mr-2 text-burgundy-600" />
                      Setup Store
                    </CardTitle>
                    <CardDescription>
                      Create your seller account to start selling
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center p-4">
                      <p className="text-sm text-gray-600 mb-4" data-testid="text-seller-setup-description">
                        You need to create a seller account before you can manage store billing.
                      </p>
                      <Button 
                        asChild
                        className="w-full bg-burgundy-600 hover:bg-burgundy-700"
                        data-testid="button-create-seller"
                      >
                        <Link href="/join">
                          Apply to Become a Seller
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Admin Only Features */}
          {isAdmin && (
            <>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2 text-burgundy-600" />
                    User Management
                  </CardTitle>
                  <CardDescription>
                    Manage users, content providers, and permissions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full bg-burgundy-600 hover:bg-burgundy-700"
                    data-testid="button-user-management"
                    onClick={() => toast({
                      title: "Coming Soon",
                      description: "User management interface is coming soon!",
                    })}
                  >
                    Manage Users
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Settings className="h-5 w-5 mr-2 text-burgundy-600" />
                    Store Settings
                  </CardTitle>
                  <CardDescription>
                    Configure store settings and create new stores
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full bg-burgundy-600 hover:bg-burgundy-700" data-testid="button-store-settings">
                    <Link href="/manage-stores">
                      Store Settings
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2 text-burgundy-600" />
                    Manage Subscriptions
                  </CardTitle>
                  <CardDescription>
                    View and manage all store billing subscriptions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full bg-burgundy-600 hover:bg-burgundy-700" data-testid="button-manage-subscriptions">
                    <Link href="/manage-subscriptions">
                      Manage Subscriptions
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {/* General User Features */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2 text-burgundy-600" />
                Account Settings
              </CardTitle>
              <CardDescription>
                Update your profile and account preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full" data-testid="button-account-settings">
                <Link href="/account-settings">
                  Account Settings
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats for Content Providers */}
        {isContentProvider && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-navy-800">0</div>
                <p className="text-sm text-gray-600">Products Listed</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-navy-800">0</div>
                <p className="text-sm text-gray-600">Total Sales</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-navy-800">0</div>
                <p className="text-sm text-gray-600">Images Uploaded</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}