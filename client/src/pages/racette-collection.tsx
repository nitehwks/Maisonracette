import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Crown, Heart, Star } from "lucide-react";
import ProductCard from "@/components/product-card";
import type { ProductWithSeller } from "@shared/schema";

export default function RacetteCollection() {
  const { data: racetteProducts = [], isLoading } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { racette: "true" }],
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <Crown className="h-12 w-12 text-primary mr-4" />
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                The Racette Collection
              </h1>
            </div>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              Original works from the House — signature pieces, limited runs, and one-of-a-kind art. 
              Each creation carries the Maison Racette name, crafted with care and marked with authenticity.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Heart className="w-4 h-4 mr-2" />
                Faith-Inspired
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Star className="w-4 h-4 mr-2" />
                Limited Edition
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Crown className="w-4 h-4 mr-2" />
                Family Heritage
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Sections */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Art Gallery Section */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                Art Gallery
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Prints, limited editions, and original artwork that speaks to the soul
              </p>
            </div>

            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, index) => (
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
            ) : racetteProducts.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {racetteProducts.map((product) => (
                  <div key={product.id} className="relative">
                    <ProductCard product={product} showSeller={false} />
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-primary/90 text-primary-foreground shadow-lg">
                        <Crown className="w-3 h-3 mr-1" />
                        Racette
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Crown className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
                  Collection Coming Soon
                </h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  We're carefully curating our signature pieces. Check back soon for beautiful 
                  creations from the heart of Maison Racette.
                </p>
                <Link href="/marketplace">
                  <Button data-testid="button-explore-marketplace">
                    Explore Marketplace
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mission Statement */}
          <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 lg:p-12 text-center">
            <div className="max-w-3xl mx-auto">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-6">
                Our Creative Calling
              </h3>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Every piece in this collection carries the Maison Racette name, crafted with care 
                and marked with authenticity. We believe that creativity is a divine gift, meant to 
                inspire, comfort, and bring beauty into the world.
              </p>
              <p className="text-muted-foreground italic">
                "Proceeds from this collection help us grow Maison Racette for all creators."
              </p>
            </div>
          </div>

          {/* Categories Preview */}
          <div className="mt-16">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                Collection Categories
              </h2>
              <p className="text-lg text-muted-foreground">
                Discover the different expressions of our creative journey
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="card-hover border border-border shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🎨</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                    Art Gallery
                  </h3>
                  <p className="text-muted-foreground">
                    Prints, limited editions, and original artwork that speaks to the soul
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover border border-border shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📖</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                    Journals & Prompts
                  </h3>
                  <p className="text-muted-foreground">
                    Faith journaling, Dreams That Still Speak, and guided reflection books
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover border border-border shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🍽️</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                    Cookbook Corner
                  </h3>
                  <p className="text-muted-foreground">
                    Family-inspired recipes and culinary traditions passed down through generations
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
