import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, ExternalLink, MapPin, Calendar } from "lucide-react";
import { SiInstagram, SiFacebook } from "react-icons/si";
import { Link } from "wouter";
import ProductCard from "@/components/product-card";
import type { Seller, ProductWithSeller } from "@shared/schema";

export default function SellerPage() {
  const { id } = useParams<{ id: string }>();

  const { data: seller, isLoading: sellerLoading, error: sellerError } = useQuery<Seller>({
    queryKey: ["/api/sellers", id],
    enabled: !!id,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { seller: id }],
    enabled: !!id,
  });

  if (sellerLoading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Banner skeleton */}
        <div className="h-64 bg-muted animate-pulse" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Profile skeleton */}
          <div className="relative -mt-20 mb-8">
            <div className="flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6">
              <div className="w-32 h-32 bg-muted rounded-full animate-pulse border-4 border-background" />
              <div className="flex-1 space-y-3">
                <div className="h-8 bg-muted rounded w-48 animate-pulse" />
                <div className="h-4 bg-muted rounded w-32 animate-pulse" />
                <div className="h-4 bg-muted rounded w-64 animate-pulse" />
              </div>
            </div>
          </div>
          
          {/* Products skeleton */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <Card key={index} className="border border-border">
                <div className="aspect-square bg-muted animate-pulse" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded mb-2 animate-pulse" />
                  <div className="h-6 bg-muted rounded mb-2 animate-pulse" />
                  <div className="h-4 bg-muted rounded w-20 animate-pulse" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (sellerError || !seller) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-muted-foreground text-2xl">👤</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Seller Not Found
          </h1>
          <p className="text-muted-foreground mb-6">
            The seller you're looking for doesn't exist or is no longer active.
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

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Banner */}
      <div className="relative h-64 overflow-hidden">
        {seller.bannerImage ? (
          <img
            src={seller.bannerImage}
            alt={`${seller.name} banner`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-warm" />
        )}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Section */}
        <div className="relative -mt-20 mb-12">
          <div className="flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6">
            {/* Avatar */}
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
              <AvatarImage src={seller.profileImage} alt={seller.name} />
              <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                {seller.name.charAt(0)}
              </AvatarFallback>
            </Avatar>

            {/* Profile Info */}
            <div className="flex-1 bg-card p-6 rounded-xl shadow-lg border border-border">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
                <div>
                  <h1 className="font-display text-3xl font-bold text-foreground mb-2" data-testid="text-seller-name">
                    {seller.name}
                  </h1>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Joined {formatDate(seller.createdAt!)}</span>
                    </div>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      Verified Seller
                    </Badge>
                  </div>

                  {seller.bio && (
                    <p className="text-muted-foreground leading-relaxed max-w-2xl" data-testid="text-seller-bio">
                      {seller.bio}
                    </p>
                  )}
                </div>

                {/* Social Links */}
                {seller.socialLinks && Object.keys(seller.socialLinks).length > 0 && (
                  <div className="flex flex-col space-y-3">
                    <span className="text-sm font-semibold text-muted-foreground">Connect</span>
                    <div className="flex space-x-3">
                      {Object.entries(seller.socialLinks).map(([platform, handle]) => (
                        <Button
                          key={platform}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2"
                          data-testid={`button-social-${platform}`}
                        >
                          {platform === "instagram" && <SiInstagram className="h-4 w-4" />}
                          {platform === "facebook" && <SiFacebook className="h-4 w-4" />}
                          {platform === "website" && <ExternalLink className="h-4 w-4" />}
                          <span className="text-xs">{handle}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Products Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                Products by {seller.name}
              </h2>
              <p className="text-muted-foreground">
                {products.length} {products.length === 1 ? "product" : "products"} available
              </p>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" data-testid="button-sort-products">
                Sort by Latest
              </Button>
            </div>
          </div>

          {productsLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <Card key={index} className="border border-border">
                  <div className="aspect-square bg-muted animate-pulse" />
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded mb-2 animate-pulse" />
                    <div className="h-6 bg-muted rounded mb-2 animate-pulse" />
                    <div className="h-4 bg-muted rounded w-20 animate-pulse" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} showSeller={false} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-muted-foreground text-3xl">📦</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-4">
                No Products Yet
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {seller.name} hasn't listed any products yet. Check back soon for beautiful creations!
              </p>
              <Link href="/marketplace">
                <Button data-testid="button-browse-marketplace">
                  Browse Other Products
                </Button>
              </Link>
            </div>
          )}
        </section>

        {/* About Section */}
        {seller.bio && (
          <section className="mt-16 mb-8">
            <Card className="border border-border shadow-lg">
              <CardContent className="p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-4">
                  About {seller.name}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {seller.bio}
                </p>
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}
