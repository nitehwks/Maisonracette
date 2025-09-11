import { useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Settings, BarChart3, Users, Package, LogOut } from "lucide-react";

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
                  <Button 
                    className="w-full bg-burgundy-600 hover:bg-burgundy-700"
                    data-testid="button-store-settings"
                    onClick={() => toast({
                      title: "Coming Soon",
                      description: "Store settings panel is coming soon!",
                    })}
                  >
                    Store Settings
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