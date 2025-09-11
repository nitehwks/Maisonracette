import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Store, PlusCircle, Star, Sparkles, Crown } from "lucide-react";
import ProductCard from "@/components/product-card";
import SellerCard from "@/components/seller-card";
import BlogCard from "@/components/blog-card";
import type { ProductWithSeller, Seller, BlogPost } from "@shared/schema";

export default function Home() {
  const { data: featuredProducts = [] } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { featured: "true" }],
  });

  const { data: racetteProducts = [] } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { racette: "true" }],
  });

  const { data: sellers = [] } = useQuery<Seller[]>({
    queryKey: ["/api/sellers"],
  });

  const { data: blogPosts = [] } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });

  const featuredSeller = sellers[1]; // Sarah Chen
  const recentPosts = blogPosts.slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-warm">
        {/* Background pattern overlay */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url('data:image/svg+xml,<svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><g fill="%23000000" fill-opacity="0.1"><circle cx="30" cy="30" r="4"/></g></svg>')`,
            }}
          />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6 text-shadow">
                Welcome to
                <span className="text-primary block">Maison Racette</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
                A house for creators, storytellers, and dreamers. Where faith meets creativity, 
                and every piece tells a story of inspiration and purpose.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/marketplace">
                  <Button size="lg" className="btn-hover w-full sm:w-auto" data-testid="button-shop-marketplace">
                    <Store className="mr-2 h-5 w-5" />
                    Shop the Marketplace
                  </Button>
                </Link>
                <Link href="/join">
                  <Button variant="outline" size="lg" className="btn-hover w-full sm:w-auto" data-testid="button-become-seller">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Become a Seller
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600"
                alt="Creative workspace with art supplies"
                className="rounded-2xl shadow-2xl w-full h-auto"
              />
              <div className="absolute -bottom-6 -left-6 bg-card p-6 rounded-xl shadow-lg border border-border">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-primary text-lg">❤️</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Faith & Creativity</p>
                    <p className="text-muted-foreground text-xs">United in purpose</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Featured Collections
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover handcrafted creations from our community of artists, writers, and dreamers
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* The Racette Collection */}
            <Card className="card-hover overflow-hidden shadow-lg border border-border">
              <div className="aspect-video overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&w=800&h=400&fit=crop"
                  alt="The Racette Collection featuring handmade journals"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    The Racette Collection
                  </h3>
                  <Crown className="h-5 w-5 text-primary" />
                </div>
                <p className="text-muted-foreground mb-4">
                  Our family's creations — the heart of Maison Racette. Faith journals, 
                  art prints, and inspired writings.
                </p>
                <Link href="/racette-collection">
                  <Button className="w-full btn-hover" data-testid="button-explore-racette">
                    Explore Collection
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Featured Seller Spotlight */}
            {featuredSeller && (
              <Card className="card-hover overflow-hidden shadow-lg border border-border">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={featuredSeller.bannerImage || "https://images.unsplash.com/photo-1568992687947-868a62a9f521?ixlib=rb-4.0.3&w=800&h=400&fit=crop"}
                    alt="Featured seller artist in their creative workspace"
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-xl font-semibold text-foreground">
                      Seller Spotlight
                    </h3>
                    <Star className="h-5 w-5 text-accent" />
                  </div>
                  <div className="mb-4">
                    <p className="font-medium text-foreground">{featuredSeller.name}</p>
                    <p className="text-sm text-muted-foreground">Watercolor Illustrations</p>
                  </div>
                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {featuredSeller.bio}
                  </p>
                  <Link href={`/seller/${featuredSeller.id}`}>
                    <Button variant="secondary" className="w-full btn-hover" data-testid="button-visit-featured-shop">
                      Visit Shop
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* New Arrivals */}
            <Card className="card-hover overflow-hidden shadow-lg border border-border">
              <div className="aspect-video overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&w=800&h=400&fit=crop"
                  alt="New arrivals featuring various handmade products"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    New Arrivals
                  </h3>
                  <Sparkles className="h-5 w-5 text-accent" />
                </div>
                <p className="text-muted-foreground mb-4">
                  Fresh creations from our community. Discover the latest additions to our marketplace.
                </p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {featuredProducts.slice(0, 3).map((product, index) => (
                    <div key={product.id} className="aspect-square bg-muted rounded overflow-hidden">
                      <img
                        src={product.images?.[0]}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <Link href="/marketplace">
                  <Button variant="outline" className="w-full btn-hover" data-testid="button-see-new">
                    See What's New
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Marketplace Preview */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Marketplace
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Browse our curated selection of handcrafted goods, digital downloads, and inspiring creations
            </p>
          </div>

          {/* Product grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
            {featuredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center">
            <Link href="/marketplace">
              <Button size="lg" className="btn-hover" data-testid="button-view-all-products">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Stories From the House
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Devotionals, creative reflections, and stories from our community of faith-driven creators
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {recentPosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>

          <div className="text-center">
            <Link href="/community">
              <Button variant="secondary" size="lg" className="btn-hover" data-testid="button-read-all-stories">
                Read All Stories
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Join Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-6">
              Become Part of the House
            </h2>
            <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
              Join our community of faith-driven creators and share your gifts with those who need 
              to see God's beauty through your work.
            </p>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PlusCircle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">1. Apply to Join</h3>
                <p className="text-muted-foreground text-sm">Share your story and creative work with us</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Store className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">2. Set Up Your Shop</h3>
                <p className="text-muted-foreground text-sm">Create your unique storefront within our house</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary text-2xl">❤️</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">3. Share Your Work</h3>
                <p className="text-muted-foreground text-sm">Touch hearts and earn income through your creativity</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-8 shadow-lg mb-8">
              <h3 className="font-display text-2xl font-semibold text-foreground mb-6">
                Why Join Maison Racette?
              </h3>
              <div className="grid sm:grid-cols-2 gap-6 text-left">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Faith-Centered Community</h4>
                    <p className="text-muted-foreground text-sm">Connect with creators who share your values</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Fair Commission</h4>
                    <p className="text-muted-foreground text-sm">Keep 85-90% of your sales revenue</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Marketing Support</h4>
                    <p className="text-muted-foreground text-sm">Featured spotlights and promotional opportunities</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Quality Standards</h4>
                    <p className="text-muted-foreground text-sm">Curated marketplace maintaining excellence</p>
                  </div>
                </div>
              </div>
            </div>

            <Link href="/join">
              <Button size="lg" className="btn-hover px-10" data-testid="button-apply-now">
                <PlusCircle className="mr-2 h-5 w-5" />
                Apply Now
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
