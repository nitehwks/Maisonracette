import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, Mail, Shield, AlertCircle } from "lucide-react";

export default function ManageUsers() {
  const { user } = useAuth();

  // Check admin access
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-600 mb-4">Access Denied</h2>
            <p className="text-gray-600">Only administrators can access user management.</p>
            <Link href="/dashboard">
              <Button className="mt-4" data-testid="button-back-dashboard">Back to Dashboard</Button>
            </Link>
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
              <h1 className="text-3xl font-bold text-navy-800 flex items-center" data-testid="heading-manage-users">
                <Users className="h-8 w-8 mr-3" />
                Manage Users
              </h1>
              <p className="text-gray-600 mt-2">View and manage all platform users</p>
            </div>
          </div>
        </div>

        {/* Coming Soon Card */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-6 w-6 mr-2" />
              User Management
            </CardTitle>
            <CardDescription>
              Comprehensive user administration tools
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center py-8">
            <div className="space-y-4">
              <div className="p-6 bg-blue-50 rounded-lg">
                <AlertCircle className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-blue-700 mb-2">Coming Soon</h3>
                <p className="text-blue-600">
                  User management features are currently in development and will be available soon.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="p-4 border rounded-lg">
                  <Mail className="h-6 w-6 text-gray-400 mb-2" />
                  <h4 className="font-medium text-gray-700">User Overview</h4>
                  <p className="text-sm text-gray-500">View all registered users</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <Shield className="h-6 w-6 text-gray-400 mb-2" />
                  <h4 className="font-medium text-gray-700">Role Management</h4>
                  <p className="text-sm text-gray-500">Assign and modify user roles</p>
                </div>
              </div>

              <div className="mt-6">
                <Link href="/manage-stores">
                  <Button className="mr-4" data-testid="button-manage-stores">
                    Manage Stores Instead
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline" data-testid="button-dashboard">
                    Return to Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}