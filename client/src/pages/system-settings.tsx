import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Settings, Server, Database, Shield, Zap, AlertCircle, CheckCircle, XCircle, RefreshCw, CreditCard } from "lucide-react";

interface SystemStatus {
  database: string;
  authentication: string;
  payments: {
    stripe: boolean;
    paypal: boolean;
    crypto: boolean;
  };
  environment: string;
  timestamp: string;
}

export default function SystemSettings() {
  const { user } = useAuth();

  // Fetch system status
  const { data: systemStatus, isLoading: statusLoading, refetch: refetchStatus } = useQuery<SystemStatus>({
    queryKey: ["/api/admin/system/status"],
    enabled: user?.role === 'admin',
    refetchInterval: 30000, // Refresh every 30 seconds
  });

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
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Server className="h-5 w-5 mr-2" />
                  System Status
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => refetchStatus()}
                  disabled={statusLoading}
                  data-testid="button-refresh-status"
                >
                  <RefreshCw className={`h-4 w-4 ${statusLoading ? 'animate-spin' : ''}`} />
                </Button>
              </CardTitle>
              <CardDescription>
                Current system health and configuration
                {systemStatus?.timestamp && (
                  <span className="block text-xs text-gray-500 mt-1">
                    Last updated: {new Date(systemStatus.timestamp).toLocaleTimeString()}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {statusLoading ? (
                <div className="text-center py-4 text-gray-500">Loading system status...</div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Database className={`h-4 w-4 mr-2 ${systemStatus?.database === 'connected' ? 'text-green-500' : 'text-red-500'}`} />
                      Database
                    </span>
                    <Badge 
                      className={systemStatus?.database === 'connected' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} 
                      data-testid="status-database"
                    >
                      {systemStatus?.database === 'connected' ? 'Connected' : 'Disconnected'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Shield className={`h-4 w-4 mr-2 ${systemStatus?.authentication === 'active' ? 'text-green-500' : 'text-red-500'}`} />
                      Authentication
                    </span>
                    <Badge 
                      className={systemStatus?.authentication === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} 
                      data-testid="status-auth"
                    >
                      {systemStatus?.authentication === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Zap className={`h-4 w-4 mr-2 text-blue-500`} />
                      Environment
                    </span>
                    <Badge 
                      className={systemStatus?.environment === 'production' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'} 
                      data-testid="status-environment"
                    >
                      {systemStatus?.environment || 'Unknown'}
                    </Badge>
                  </div>
                </>
              )}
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
              <CardDescription>Connected payment services status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {statusLoading ? (
                <div className="text-center py-4 text-gray-500">Loading integration status...</div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center">
                      <CreditCard className={`h-4 w-4 mr-2 ${systemStatus?.payments.stripe ? 'text-green-500' : 'text-red-500'}`} />
                      Stripe (Cards)
                    </span>
                    <Badge 
                      className={systemStatus?.payments.stripe ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} 
                      data-testid="status-stripe"
                    >
                      {systemStatus?.payments.stripe ? 'Connected' : 'Not Connected'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Shield className={`h-4 w-4 mr-2 ${systemStatus?.payments.paypal ? 'text-green-500' : 'text-red-500'}`} />
                      PayPal
                    </span>
                    <Badge 
                      className={systemStatus?.payments.paypal ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} 
                      data-testid="status-paypal"
                    >
                      {systemStatus?.payments.paypal ? 'Connected' : 'Not Connected'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Zap className={`h-4 w-4 mr-2 ${systemStatus?.payments.crypto ? 'text-green-500' : 'text-red-500'}`} />
                      Cryptocurrency (NOWPayments)
                    </span>
                    <Badge 
                      className={systemStatus?.payments.crypto ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} 
                      data-testid="status-crypto"
                    >
                      {systemStatus?.payments.crypto ? 'Ready' : 'Not Configured'}
                    </Badge>
                  </div>
                </>
              )}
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