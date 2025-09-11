import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, Store, Settings, Package, BarChart3, Eye, Edit } from "lucide-react";
import type { Seller, ProductWithSeller } from "@shared/schema";

export default function ManageStores() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");

  // Fetch all stores for admin
  const { data: stores = [], isLoading: storesLoading } = useQuery<Seller[]>({
    queryKey: ["/api/sellers"],
    enabled: user?.role === 'admin',
  });

  // Fetch products for selected store
  const { data: storeProducts = [], isLoading: productsLoading } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { sellerId: selectedStoreId }],
    enabled: !!selectedStoreId,
  });

  const selectedStore = stores.find(store => store.id === selectedStoreId);

  // Update store status mutation
  const updateStoreStatusMutation = useMutation({
    mutationFn: async ({ storeId, status }: { storeId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/admin/sellers/${storeId}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Store Status Updated",
        description: "The store status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/sellers"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error Updating Store",
        description: error.message || "Failed to update store status.",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (storeId: string, newStatus: string) => {
    updateStoreStatusMutation.mutate({ storeId, status: newStatus });
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-4">Access Denied</h2>
            <p className="text-gray-600">Only administrators can access store management.</p>
            <Link href="/dashboard">
              <Button className="mt-4">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (storesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 flex items-center justify-center">
        <div className="text-navy-800">Loading stores...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button asChild variant="outline" size="sm" data-testid="button-back-dashboard">
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-navy-800 flex items-center" data-testid="heading-manage-stores">
                <Store className="h-8 w-8 mr-3" />
                Manage Stores
              </h1>
              <p className="text-gray-600 mt-2">Oversee and manage all stores as administrator</p>
            </div>
          </div>
        </div>

        {/* Store Selector */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Select Store to Manage</CardTitle>
            <CardDescription>
              Choose a store to manage its products, settings, and operations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <Select value={selectedStoreId} onValueChange={setSelectedStoreId}>
                <SelectTrigger className="w-full max-w-md" data-testid="select-store">
                  <SelectValue placeholder="Choose a store to manage..." />
                </SelectTrigger>
                <SelectContent>
                  {stores.map((store) => (
                    <SelectItem key={store.id} value={store.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{store.name}</span>
                        <Badge 
                          variant={store.status === 'approved' ? 'default' : 
                                  store.status === 'pending' ? 'secondary' : 'destructive'}
                          className="ml-2"
                        >
                          {store.status}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {selectedStore && (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange(selectedStoreId, 'approved')}
                    disabled={selectedStore.status === 'approved'}
                    data-testid="button-approve-store"
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange(selectedStoreId, 'suspended')}
                    disabled={selectedStore.status === 'suspended'}
                    data-testid="button-suspend-store"
                  >
                    Suspend
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Selected Store Overview */}
        {selectedStore ? (
          <>
            {/* Store Info Card */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Store className="h-6 w-6 mr-2" />
                    {selectedStore.name}
                  </div>
                  <Badge 
                    variant={selectedStore.status === 'approved' ? 'default' : 
                            selectedStore.status === 'pending' ? 'secondary' : 'destructive'}
                  >
                    {selectedStore.status}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Managing store owned by {selectedStore.email}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-navy-800" data-testid="text-store-products">
                      {storeProducts.length}
                    </div>
                    <p className="text-sm text-gray-600">Products</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-navy-800" data-testid="text-store-sales">
                      {selectedStore.salesCount || 0}
                    </div>
                    <p className="text-sm text-gray-600">Total Sales</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-navy-800" data-testid="text-store-earnings">
                      ${selectedStore.totalEarnings || '0.00'}
                    </div>
                    <p className="text-sm text-gray-600">Total Earnings</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Store Management Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              
              {/* Manage Products */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Package className="h-5 w-5 mr-2 text-burgundy-600" />
                    Products
                  </CardTitle>
                  <CardDescription>
                    Manage store products and inventory
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    asChild 
                    className="w-full"
                    data-testid="button-manage-store-products"
                  >
                    <Link href={`/manage-products?storeId=${selectedStoreId}`}>
                      <Package className="h-4 w-4 mr-2" />
                      Manage Products
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              {/* View Store */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Eye className="h-5 w-5 mr-2 text-burgundy-600" />
                    View Store
                  </CardTitle>
                  <CardDescription>
                    View the public store page
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    asChild 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-view-store"
                  >
                    <Link href={`/seller/${selectedStoreId}`}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Store
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Store Settings */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Settings className="h-5 w-5 mr-2 text-burgundy-600" />
                    Settings
                  </CardTitle>
                  <CardDescription>
                    Edit store profile and settings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full"
                    onClick={() => toast({
                      title: "Coming Soon",
                      description: "Store settings management is coming soon!",
                    })}
                    data-testid="button-store-settings"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Edit Settings
                  </Button>
                </CardContent>
              </Card>

              {/* Analytics */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <BarChart3 className="h-5 w-5 mr-2 text-burgundy-600" />
                    Analytics
                  </CardTitle>
                  <CardDescription>
                    View store performance data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => toast({
                      title: "Coming Soon",
                      description: "Store analytics are coming soon!",
                    })}
                    data-testid="button-store-analytics"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    View Analytics
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recent Products */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Products</CardTitle>
                <CardDescription>
                  Latest products from this store
                </CardDescription>
              </CardHeader>
              <CardContent>
                {productsLoading ? (
                  <div className="text-center py-8 text-gray-500">Loading products...</div>
                ) : storeProducts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p>This store has no products yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {storeProducts.slice(0, 6).map((product) => (
                      <div
                        key={product.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <img
                          src={product.images?.[0] || "/placeholder-product.jpg"}
                          alt={product.title}
                          className="w-full h-32 object-cover rounded mb-3"
                        />
                        <h4 className="font-semibold mb-2 line-clamp-1" data-testid={`text-product-title-${product.id}`}>
                          {product.title}
                        </h4>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-primary" data-testid={`text-product-price-${product.id}`}>
                            ${product.price}
                          </span>
                          <Badge variant={product.inStock ? "default" : "destructive"}>
                            {product.inStock ? "In Stock" : "Out of Stock"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {storeProducts.length > 6 && (
                  <div className="text-center mt-6">
                    <Button asChild variant="outline">
                      <Link href={`/manage-products?storeId=${selectedStoreId}`}>
                        View All Products ({storeProducts.length})
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : (
          /* No Store Selected */
          <Card>
            <CardContent className="py-16 text-center">
              <Store className="h-16 w-16 mx-auto text-gray-400 mb-6" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Select a Store to Manage</h3>
              <p className="text-gray-500 mb-6">
                Choose a store from the dropdown above to start managing its products, settings, and operations.
              </p>
              <div className="text-sm text-gray-600">
                <p><strong>Total Stores:</strong> {stores.length}</p>
                <p><strong>Approved:</strong> {stores.filter(s => s.status === 'approved').length}</p>
                <p><strong>Pending:</strong> {stores.filter(s => s.status === 'pending').length}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}