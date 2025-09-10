import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  ShoppingCart, 
  Download, 
  Star, 
  Crown, 
  Heart, 
  Share2, 
  ArrowLeft,
  Package,
  Truck,
  Shield,
  ExternalLink
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ProductCard from "@/components/product-card";
import type { ProductWithSeller } from "@shared/schema";

export default function Product() {
  const { id } = useParams<{ id: string }>();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: product, isLoading, error } = useQuery<ProductWithSeller>({
    queryKey: ["/api/products", id],
    enabled: !!id,
  });

  const { data: relatedProducts = [] } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { seller: product?.sellerId }],
    enabled: !!product?.sellerId,
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/cart", {
        productId: id,
        quantity,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Added to cart!",
        description: `${product?.title} has been added to your cart.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Failed to add to cart",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Image skeleton */}
            <div>
              <div className="aspect-square bg-muted rounded-2xl animate-pulse mb-4" />
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="aspect-square bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            </div>
            
            {/* Content skeleton */}
            <div className="space-y-6">
              <div className="h-8 bg-muted rounded animate-pulse" />
              <div className="h-6 bg-muted rounded w-3/4 animate-pulse" />
              <div className="h-10 bg-muted rounded w-32 animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
              </div>
              <div className="h-12 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-muted-foreground" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Product Not Found
          </h1>
          <p className="text-muted-foreground mb-6">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/marketplace">
            <Button data-testid="button-back-marketplace">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Marketplace
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const otherProducts = relatedProducts.filter(p => p.id !== product.id).slice(0, 4);
  const images = product.images || [];
  const currentImage = images[selectedImageIndex] || "/placeholder-product.jpg";

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-8">
          <Link href="/marketplace" className="hover:text-foreground transition-colors" data-testid="link-breadcrumb-marketplace">
            Marketplace
          </Link>
          <span>/</span>
          <span className="text-foreground" data-testid="text-breadcrumb-product">
            {product.title}
          </span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden border border-border shadow-lg mb-4">
              <img
                src={currentImage}
                alt={product.title}
                className="w-full h-full object-cover"
                data-testid="image-product-main"
              />
            </div>
            
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index
                        ? "border-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                    data-testid={`button-image-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Title and Badges */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground leading-tight" data-testid="text-product-title">
                  {product.title}
                </h1>
                <div className="flex space-x-2 flex-shrink-0 ml-4">
                  <Button variant="ghost" size="sm" data-testid="button-favorite">
                    <Heart className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="sm" data-testid="button-share">
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {product.isRacetteCollection && (
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <Crown className="w-3 h-3 mr-1" />
                    Racette Collection
                  </Badge>
                )}
                {product.isDigital && (
                  <Badge variant="secondary">
                    <Download className="w-3 h-3 mr-1" />
                    Digital Download
                  </Badge>
                )}
                {product.featured && (
                  <Badge variant="outline">
                    <Star className="w-3 h-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>
            </div>

            {/* Seller Info */}
            {product.seller && (
              <div className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={product.seller.profileImage} alt={product.seller.name} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {product.seller.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold text-foreground" data-testid="text-seller-name">
                    {product.seller.name}
                  </p>
                  <p className="text-sm text-muted-foreground">Seller</p>
                </div>
                <Link href={`/seller/${product.seller.id}`}>
                  <Button variant="outline" size="sm" data-testid="button-view-seller">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Shop
                  </Button>
                </Link>
              </div>
            )}

            {/* Price */}
            <div>
              <p className="text-3xl font-bold text-primary" data-testid="text-product-price">
                ${product.price}
              </p>
              {product.isDigital && (
                <p className="text-sm text-muted-foreground">
                  Instant download after purchase
                </p>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="font-semibold text-foreground mb-3">Description</h3>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
                  {product.description}
                </p>
              </div>
            )}

            <Separator />

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              {!product.isDigital && (
                <div className="flex items-center space-x-4">
                  <label className="font-semibold text-foreground">Quantity:</label>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      data-testid="button-decrease-quantity"
                    >
                      -
                    </Button>
                    <span className="w-12 text-center font-medium" data-testid="text-quantity">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(quantity + 1)}
                      data-testid="button-increase-quantity"
                    >
                      +
                    </Button>
                  </div>
                </div>
              )}

              <Button
                size="lg"
                className="w-full btn-hover"
                onClick={() => addToCartMutation.mutate()}
                disabled={addToCartMutation.isPending || !product.inStock}
                data-testid="button-add-to-cart"
              >
                {addToCartMutation.isPending ? (
                  "Adding to Cart..."
                ) : product.isDigital ? (
                  <>
                    <Download className="mr-2 h-5 w-5" />
                    Add to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Add to Cart
                  </>
                )}
              </Button>

              {!product.inStock && (
                <p className="text-center text-destructive font-medium">
                  Currently out of stock
                </p>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex items-center space-x-3 text-sm">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Quality guaranteed</span>
              </div>
              {!product.isDigital && (
                <div className="flex items-center space-x-3 text-sm">
                  <Truck className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">Ships within 3-5 business days</span>
                </div>
              )}
              <div className="flex items-center space-x-3 text-sm">
                <Heart className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Made with love and faith</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {otherProducts.length > 0 && (
          <section className="mt-16">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                More from {product.seller?.name}
              </h2>
              <p className="text-lg text-muted-foreground">
                Discover other beautiful creations from this seller
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {otherProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} showSeller={false} />
              ))}
            </div>

            <div className="text-center mt-8">
              <Link href={`/seller/${product.seller?.id}`}>
                <Button variant="outline" className="btn-hover" data-testid="button-view-all-seller">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View All Products
                </Button>
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
