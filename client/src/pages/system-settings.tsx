import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Settings, Server, Database, Shield, Zap, AlertCircle } from "lucide-react";

export default function SystemSettings() {
  const { user } = useAuth();

  // Check admin access
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-600 mb-4">Access Denied</h2>
            <p className="text-gray-600">Only administrators can access system settings.</p>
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
              <h1 className="text-3xl font-bold text-navy-800 flex items-center" data-testid="heading-system-settings">
                <Settings className="h-8 w-8 mr-3" />
                System Settings
              </h1>
              <p className="text-gray-600 mt-2">Configure platform settings and system parameters</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Server className="h-5 w-5 mr-2" />
                System Status
              </CardTitle>
              <CardDescription>Current system health and configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <Database className="h-4 w-4 mr-2 text-green-500" />
                  Database
                </span>
                <Badge className="bg-green-100 text-green-700" data-testid="status-database">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <Shield className="h-4 w-4 mr-2 text-green-500" />
                  Authentication
                </span>
                <Badge className="bg-green-100 text-green-700" data-testid="status-auth">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <Zap className="h-4 w-4 mr-2 text-green-500" />
                  Payment Processing
                </span>
                <Badge className="bg-green-100 text-green-700" data-testid="status-payments">Operational</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Configuration Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Configuration
              </CardTitle>
              <CardDescription>Platform configuration options</CardDescription>
            </CardHeader>
            <CardContent className="text-center py-8">
              <div className="p-6 bg-yellow-50 rounded-lg">
                <Settings className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-yellow-700 mb-2">Settings Panel Coming Soon</h3>
                <p className="text-yellow-600">
                  Advanced system configuration tools are being developed.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Fee Structure Management */}
          <Card>
            <CardHeader>
              <CardTitle>Fee Structure</CardTitle>
              <CardDescription>Current platform fee configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-700">First 5 Sales</h4>
                <p className="text-blue-600 text-sm">10% platform fee</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-700">Sales 6+</h4>
                <p className="text-blue-600 text-sm">20% platform fee</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-700">Monthly Subscription</h4>
                <p className="text-blue-600 text-sm">$15/month (first month free)</p>
              </div>
            </CardContent>
          </Card>

          {/* Integration Status */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Integrations</CardTitle>
              <CardDescription>Connected payment services</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Stripe (Cards)</span>
                <Badge className="bg-green-100 text-green-700">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>PayPal</span>
                <Badge className="bg-green-100 text-green-700">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Cryptocurrency</span>
                <Badge className="bg-green-100 text-green-700">Ready</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <Card className="mt-6">
          <CardContent className="py-6">
            <div className="flex justify-center space-x-4">
              <Link href="/manage-stores">
                <Button data-testid="button-manage-stores">
                  Manage Stores
                </Button>
              </Link>
              <Link href="/manage-products">
                <Button variant="outline" data-testid="button-manage-products">
                  Manage Products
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