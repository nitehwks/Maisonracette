import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, BarChart3, CreditCard, DollarSign, TrendingUp, AlertCircle } from "lucide-react";

export default function PaymentAnalytics() {
  const { user } = useAuth();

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

        {/* Coming Soon Card */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-6 w-6 mr-2" />
              Payment Analytics Dashboard
            </CardTitle>
            <CardDescription>
              Comprehensive payment tracking and financial insights
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center py-8">
            <div className="space-y-6">
              <div className="p-6 bg-green-50 rounded-lg">
                <TrendingUp className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-green-700 mb-2">Analytics Coming Soon</h3>
                <p className="text-green-600">
                  Advanced payment analytics and reporting features are in development.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 text-gray-400 mb-3 mx-auto" />
                  <h4 className="font-medium text-gray-700">Revenue Tracking</h4>
                  <p className="text-sm text-gray-500 mt-1">Monitor platform revenue and fees</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <CreditCard className="h-8 w-8 text-gray-400 mb-3 mx-auto" />
                  <h4 className="font-medium text-gray-700">Payment Methods</h4>
                  <p className="text-sm text-gray-500 mt-1">Track usage across payment types</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <BarChart3 className="h-8 w-8 text-gray-400 mb-3 mx-auto" />
                  <h4 className="font-medium text-gray-700">Transaction Reports</h4>
                  <p className="text-sm text-gray-500 mt-1">Detailed transaction analytics</p>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-700 mb-2">Planned Features:</h4>
                <ul className="text-sm text-blue-600 space-y-1">
                  <li>• Real-time payment tracking</li>
                  <li>• Fee structure analytics (10% first 5 sales, 20% thereafter)</li>
                  <li>• Monthly subscription revenue ($15/month tracking)</li>
                  <li>• Cryptocurrency payment insights</li>
                  <li>• Export capabilities for financial reports</li>
                </ul>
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