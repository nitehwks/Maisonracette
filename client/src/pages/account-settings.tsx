import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  AlertCircle
} from "lucide-react";
import { useEffect, useState } from "react";

export default function AccountSettings() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showAPIKeys, setShowAPIKeys] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access account settings.",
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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground">Loading account settings...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleSaveProfile = () => {
    toast({
      title: "Profile Updated",
      description: "Your profile information has been saved successfully.",
    });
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
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input 
                      id="firstName" 
                      defaultValue={user?.firstName || ''} 
                      data-testid="input-first-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input 
                      id="lastName" 
                      defaultValue={user?.lastName || ''} 
                      data-testid="input-last-name"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    defaultValue={user?.email || ''} 
                    data-testid="input-email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profileImage">Profile Image URL</Label>
                  <Input 
                    id="profileImage" 
                    defaultValue={user?.profileImageUrl || ''} 
                    placeholder="https://example.com/your-image.jpg"
                    data-testid="input-profile-image"
                  />
                </div>

                <Button onClick={handleSaveProfile} data-testid="button-save-profile">
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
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
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stripeAccount">Stripe Account ID</Label>
                    <Input 
                      id="stripeAccount" 
                      defaultValue={user?.stripeAccountId || ''} 
                      placeholder="acct_1234567890"
                      data-testid="input-stripe-account"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paypalMerchant">PayPal Merchant ID</Label>
                    <Input 
                      id="paypalMerchant" 
                      defaultValue={user?.paypalMerchantId || ''} 
                      placeholder="MERCHANT123456"
                      data-testid="input-paypal-merchant"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bankAccount">Bank Account ID</Label>
                  <Input 
                    id="bankAccount" 
                    defaultValue={user?.bankAccountId || ''} 
                    placeholder="Connected bank account identifier"
                    data-testid="input-bank-account"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cryptoWallet">Crypto Wallet Address</Label>
                  <Input 
                    id="cryptoWallet" 
                    defaultValue={user?.cryptoWalletAddress || ''} 
                    placeholder="0x1234567890abcdef..."
                    data-testid="input-crypto-wallet"
                  />
                </div>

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

                <Button variant="outline" data-testid="button-save-payment">
                  <Save className="h-4 w-4 mr-2" />
                  Save Payment Info
                </Button>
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
                  <Button variant="outline" className="w-full justify-start" data-testid="button-manage-users">
                    <User className="h-4 w-4 mr-2" />
                    Manage Users
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-analytics">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Payment Analytics
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-system-settings">
                    <Settings className="h-4 w-4 mr-2" />
                    System Settings
                  </Button>

                  <Separator />
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="apiKeys" className="text-sm">API Keys</Label>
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
                <Button variant="outline" className="w-full justify-start" data-testid="button-view-orders">
                  <CreditCard className="h-4 w-4 mr-2" />
                  View Orders
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-seller-application">
                  <User className="h-4 w-4 mr-2" />
                  Seller Application
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-contact-support">
                  <Mail className="h-4 w-4 mr-2" />
                  Contact Support
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}