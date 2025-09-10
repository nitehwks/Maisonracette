import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Filter } from "lucide-react";
import ProductCard from "@/components/product-card";
import type { ProductWithSeller, Category } from "@shared/schema";

export default function Marketplace() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: allProducts = [], isLoading } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products"],
  });

  // Filter and sort products
  const filteredProducts = allProducts
    .filter((product) => {
      // Category filter
      if (selectedCategory !== "all") {
        const category = categories.find(cat => cat.slug === selectedCategory);
        if (category && product.categoryId !== category.id) {
          return false;
        }
      }

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          product.title.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          product.seller?.name.toLowerCase().includes(query)
        );
      }

      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return parseFloat(a.price) - parseFloat(b.price);
        case "price-high":
          return parseFloat(b.price) - parseFloat(a.price);
        case "name":
          return a.title.localeCompare(b.title);
        case "newest":
        default:
          return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
      }
    });

  const handleCategoryClick = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
  };

  const categoryIcons: Record<string, string> = {
    "art-prints": "🎨",
    "journals-books": "📖", 
    "digital-downloads": "💾",
    "faith-reflection": "✝️",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-16 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-6">
              The Marketplace
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Handmade, heartfelt, and homegrown creations from the House. 
              Discover unique pieces that tell stories of faith and creativity.
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products, creators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 h-12 text-lg"
                data-testid="input-marketplace-search"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Navigation */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              onClick={() => handleCategoryClick("all")}
              className="rounded-full"
              data-testid="button-category-all"
            >
              All
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.slug ? "default" : "outline"}
                onClick={() => handleCategoryClick(category.slug)}
                className="rounded-full"
                data-testid={`button-category-${category.slug}`}
              >
                <span className="mr-2">{categoryIcons[category.slug] || "📁"}</span>
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-sm">
              {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
            </Badge>
            {searchQuery && (
              <Badge variant="secondary" className="text-sm">
                Search: "{searchQuery}"
              </Badge>
            )}
            {selectedCategory !== "all" && (
              <Badge variant="secondary" className="text-sm">
                {categories.find(cat => cat.slug === selectedCategory)?.name}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48" data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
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
        ) : filteredProducts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
                No products found
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery 
                  ? `We couldn't find any products matching "${searchQuery}". Try adjusting your search terms.`
                  : "No products are available in this category yet. Check back soon for new arrivals!"
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {searchQuery && (
                  <Button
                    variant="outline"
                    onClick={() => setSearchQuery("")}
                    data-testid="button-clear-search"
                  >
                    Clear Search
                  </Button>
                )}
                <Button
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  data-testid="button-view-all"
                >
                  View All Products
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Call to Action for Sellers */}
        {!searchQuery && selectedCategory === "all" && (
          <section className="mt-16 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 text-center">
            <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
              Your work belongs here.
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Join the Maison Racette family of makers and share your creations with a community 
              that values faith, creativity, and authentic craftsmanship.
            </p>
            <Button size="lg" variant="outline" className="btn-hover" data-testid="button-become-seller-cta">
              Become a Seller
            </Button>
          </section>
        )}
      </div>
    </div>
  );
}
