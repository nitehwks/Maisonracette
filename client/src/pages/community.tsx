import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Users, Heart, Filter } from "lucide-react";
import BlogCard from "@/components/blog-card";
import type { BlogPost } from "@shared/schema";

export default function Community() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: allPosts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });

  const { data: categoryPosts = [] } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog", { category: selectedCategory }],
    enabled: selectedCategory !== "all",
  });

  const posts = selectedCategory === "all" ? allPosts : categoryPosts;

  const categories = [
    { value: "all", label: "All Stories", icon: "📚" },
    { value: "faith", label: "Faith Reflections", icon: "✝️" },
    { value: "creator-story", label: "Creator Stories", icon: "👨‍🎨" },
    { value: "tutorial", label: "Creative Tips", icon: "💡" },
  ];

  const featuredPost = posts[0];
  const regularPosts = posts.slice(1);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <BookOpen className="h-12 w-12 text-primary mr-4" />
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                Stories From the House
              </h1>
            </div>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              Devotionals, creative reflections, and stories from our community of faith-driven creators. 
              Where inspiration meets authentic living and creativity finds its divine purpose.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Heart className="w-4 h-4 mr-2" />
                Faith & Inspiration
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Users className="w-4 h-4 mr-2" />
                Community Stories
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Filter className="w-4 h-4 mr-2" />
                Creative Guidance
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Category Navigation */}
      <section className="py-8 border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.value)}
                className="rounded-full"
                data-testid={`button-category-${category.value}`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="space-y-8">
              {/* Featured Post Skeleton */}
              <Card className="border border-border">
                <div className="grid lg:grid-cols-2 gap-0">
                  <div className="aspect-video lg:aspect-square bg-muted animate-pulse" />
                  <CardContent className="p-8">
                    <div className="h-6 bg-muted rounded mb-4 animate-pulse" />
                    <div className="h-8 bg-muted rounded mb-4 animate-pulse" />
                    <div className="space-y-2 mb-6">
                      <div className="h-4 bg-muted rounded animate-pulse" />
                      <div className="h-4 bg-muted rounded animate-pulse" />
                      <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    </div>
                    <div className="h-10 bg-muted rounded w-32 animate-pulse" />
                  </CardContent>
                </div>
              </Card>
              
              {/* Regular Posts Skeleton */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="border border-border">
                    <div className="aspect-video bg-muted animate-pulse" />
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded mb-3 animate-pulse" />
                      <div className="h-6 bg-muted rounded mb-4 animate-pulse" />
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded animate-pulse" />
                        <div className="h-4 bg-muted rounded animate-pulse" />
                        <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-16">
              {/* Featured Story */}
              {featuredPost && (
                <div>
                  <div className="text-center mb-8">
                    <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                      Featured Story
                    </h2>
                    <div className="w-20 h-1 bg-primary mx-auto" />
                  </div>
                  
                  <Card className="card-hover border border-border shadow-xl overflow-hidden">
                    <div className="grid lg:grid-cols-2 gap-0">
                      {featuredPost.image && (
                        <div className="aspect-video lg:aspect-square overflow-hidden">
                          <img
                            src={featuredPost.image}
                            alt={featuredPost.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <CardContent className="p-8 flex flex-col justify-center">
                        <Badge className="w-fit mb-4 bg-primary/10 text-primary border-primary/20">
                          {featuredPost.category === "faith" && "Faith Reflection"}
                          {featuredPost.category === "creator-story" && "Creator Story"}
                          {featuredPost.category === "tutorial" && "Creative Tips"}
                        </Badge>
                        
                        <h3 className="font-display text-2xl lg:text-3xl font-bold text-foreground mb-4 leading-tight">
                          {featuredPost.title}
                        </h3>
                        
                        {featuredPost.excerpt && (
                          <p className="text-muted-foreground mb-6 text-lg leading-relaxed">
                            {featuredPost.excerpt}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">
                            by {featuredPost.author}
                          </span>
                          
                          <Button className="btn-hover" data-testid={`button-read-featured-${featuredPost.id}`}>
                            Read Story
                          </Button>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                </div>
              )}

              {/* Regular Stories Grid */}
              {regularPosts.length > 0 && (
                <div>
                  <div className="text-center mb-12">
                    <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                      More Stories
                    </h2>
                    <div className="w-20 h-1 bg-primary mx-auto" />
                  </div>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {regularPosts.map((post) => (
                      <BlogCard key={post.id} post={post} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
                No stories found
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {selectedCategory !== "all" 
                  ? `No stories in the ${categories.find(c => c.value === selectedCategory)?.label} category yet.`
                  : "No stories have been published yet."
                } Check back soon for inspiring content!
              </p>
              <Button
                onClick={() => setSelectedCategory("all")}
                data-testid="button-view-all-stories"
              >
                View All Stories
              </Button>
            </div>
          )}

          {/* Call to Action */}
          <div className="mt-16 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 text-center">
            <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
              Share Your Story
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Have a story of faith, creativity, or inspiration to share? We'd love to hear from you 
              and feature your journey in our community.
            </p>
            <Button size="lg" variant="outline" className="btn-hover" data-testid="button-share-story">
              <Heart className="mr-2 h-5 w-5" />
              Share Your Story
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
