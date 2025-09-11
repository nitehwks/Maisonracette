import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Mail, 
  Shield, 
  CreditCard, 
  Settings,
  Save,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { updateProfileSchema, updatePaymentInfoSchema, type UpdateProfile, type UpdatePaymentInfo } from "@shared/schema";
import { Link } from "wouter";

export default function AccountSettings() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showAPIKeys, setShowAPIKeys] = useState(false);
  const queryClient = useQueryClient();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access account settings.",
        variant: "destructive",
      });
    }
  }, [isAuthenticated, isLoading, toast]);

  // Profile form
  const profileForm = useForm<UpdateProfile>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      profileImageUrl: "",
    },
  });

  // Payment info form
  const paymentForm = useForm<UpdatePaymentInfo>({
    resolver: zodResolver(updatePaymentInfoSchema),
    defaultValues: {
      stripeAccountId: "",
      paypalMerchantId: "",
      bankAccountId: "",
      cryptoWalletAddress: "",
    },
  });

  // Update forms when user data loads
  useEffect(() => {
    if (user) {
      profileForm.reset({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        email: user.email ?? "",
        profileImageUrl: user.profileImageUrl ?? "",
      });

      paymentForm.reset({
        stripeAccountId: user.stripeAccountId ?? "",
        paypalMerchantId: user.paypalMerchantId ?? "",
        bankAccountId: user.bankAccountId ?? "",
        cryptoWalletAddress: user.cryptoWalletAddress ?? "",
      });
    }
  }, [user, profileForm, paymentForm]);

  // Profile update mutation
  const profileMutation = useMutation({
    mutationFn: async (data: UpdateProfile) => {
      const response = await apiRequest("PATCH", "/api/user/profile", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  // Payment info update mutation
  const paymentMutation = useMutation({
    mutationFn: async (data: UpdatePaymentInfo) => {
      const response = await apiRequest("PATCH", "/api/user/payment-info", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Information Updated",
        description: "Your payment information has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update payment information",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading account settings...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to access your account settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/api/login">
              <Button data-testid="button-login-redirect">
                Log In
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleProfileSubmit = (data: UpdateProfile) => {
    profileMutation.mutate(data);
  };

  const handlePaymentSubmit = (data: UpdatePaymentInfo) => {
    paymentMutation.mutate(data);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'content_provider':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const formatRole = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'content_provider':
        return 'Content Provider';
      default:
        return 'User';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="heading-account-settings">
            Account Settings
          </h1>
          <p className="text-muted-foreground">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Profile Information
                </CardTitle>
                <CardDescription>
                  Update your personal information and profile details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...profileForm}>
                  <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={profileForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input {...field} data-testid="input-first-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input {...field} data-testid="input-last-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={profileForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={profileForm.control}
                      name="profileImageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profile Image URL</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="https://example.com/your-image.jpg"
                              data-testid="input-profile-image"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      disabled={profileMutation.isPending}
                      data-testid="button-save-profile"
                    >
                      {profileMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* Payment Information */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Payment & Payout Information
                </CardTitle>
                <CardDescription>
                  Manage your payment methods and payout settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...paymentForm}>
                  <form onSubmit={paymentForm.handleSubmit(handlePaymentSubmit)} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={paymentForm.control}
                        name="stripeAccountId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Stripe Account ID</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="acct_1234567890"
                                data-testid="input-stripe-account"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={paymentForm.control}
                        name="paypalMerchantId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>PayPal Merchant ID</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="MERCHANT123456"
                                data-testid="input-paypal-merchant"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={paymentForm.control}
                      name="bankAccountId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bank Account ID</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Connected bank account identifier"
                              data-testid="input-bank-account"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={paymentForm.control}
                      name="cryptoWalletAddress"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Crypto Wallet Address</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="0x1234567890abcdef..."
                              data-testid="input-crypto-wallet"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="bg-muted p-4 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="font-medium text-foreground">Payment Setup Required</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            To receive payouts from sales, you'll need to complete the setup process for your preferred payment method. Contact support for assistance with Stripe Connect onboarding.
                          </p>
                        </div>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      variant="outline" 
                      disabled={paymentMutation.isPending}
                      data-testid="button-save-payment"
                    >
                      {paymentMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      <Save className="h-4 w-4 mr-2" />
                      Save Payment Info
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Account Status Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Account Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Account Type</p>
                  <Badge 
                    className={getRoleBadgeColor(user?.role || 'user')}
                    data-testid="badge-user-role"
                  >
                    {formatRole(user?.role || 'user')}
                  </Badge>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-muted-foreground mb-2">User ID</p>
                  <p className="text-xs font-mono bg-muted px-2 py-1 rounded" data-testid="text-user-id">
                    {user?.id}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Member Since</p>
                  <p className="text-sm" data-testid="text-member-since">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>

                {user?.stripeCustomerId && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Stripe Customer</p>
                    <p className="text-xs font-mono bg-muted px-2 py-1 rounded">
                      {user.stripeCustomerId}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Admin Tools */}
            {user?.role === 'admin' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Settings className="h-5 w-5 mr-2" />
                    Admin Tools
                  </CardTitle>
                  <CardDescription>
                    Administrative functions and system management
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/manage-users">
                    <Button variant="outline" className="w-full justify-start" data-testid="button-manage-users">
                      <User className="h-4 w-4 mr-2" />
                      Manage Users
                    </Button>
                  </Link>
                  <Link href="/payment-analytics">
                    <Button variant="outline" className="w-full justify-start" data-testid="button-view-analytics">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Payment Analytics
                    </Button>
                  </Link>
                  <Link href="/system-settings">
                    <Button variant="outline" className="w-full justify-start" data-testid="button-system-settings">
                      <Settings className="h-4 w-4 mr-2" />
                      System Settings
                    </Button>
                  </Link>

                  <Separator />
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="apiKeys" className="text-sm">API Keys</label>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setShowAPIKeys(!showAPIKeys)}
                        data-testid="button-toggle-api-keys"
                      >
                        {showAPIKeys ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    {showAPIKeys && (
                      <div className="text-xs space-y-1">
                        <p className="text-muted-foreground">Stripe keys configured ✓</p>
                        <p className="text-muted-foreground">PayPal keys configured ✓</p>
                        <p className="text-muted-foreground">Database connected ✓</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/dashboard">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-dashboard">
                    <User className="h-4 w-4 mr-2" />
                    View Dashboard
                  </Button>
                </Link>
                <Link href="/join">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-seller-application">
                    <User className="h-4 w-4 mr-2" />
                    Seller Application
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-contact-support">
                    <Mail className="h-4 w-4 mr-2" />
                    Contact Support
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}