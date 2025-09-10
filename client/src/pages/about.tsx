import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Home, Heart, Users, Star, ArrowRight } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <Home className="h-12 w-12 text-primary mr-4" />
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                The Story of Maison Racette
              </h1>
            </div>
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Maison means "house" — and Racette is our family name. Together, Maison Racette 
              is a home for creativity, faith, and community where every creator finds their place.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground mb-6">
                Our Beginning
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Maison Racette began as a vision to create more than just a marketplace — 
                  we wanted to build a true home for creators who believe that their gifts 
                  are meant to inspire, comfort, and bring beauty into the world.
                </p>
                <p>
                  Founded on the belief that creativity is a divine gift, our house welcomes 
                  artists, writers, makers, and dreamers who share our values of faith, 
                  authenticity, and community support.
                </p>
                <p>
                  What started as a family dream has grown into a thriving community where 
                  creators not only share their work but also their stories, their struggles, 
                  and their triumphs in the journey of faithful creativity.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&w=600&h=500&fit=crop"
                alt="Creative workspace showcasing the heart of Maison Racette"
                className="rounded-2xl shadow-xl w-full h-auto"
              />
              <div className="absolute -bottom-6 -right-6 bg-card p-4 rounded-xl shadow-lg border border-border">
                <div className="text-center">
                  <p className="font-semibold text-foreground text-sm">Founded on</p>
                  <p className="text-primary font-bold">Faith & Creativity</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mission, Vision, Values */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="border border-border shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-4">
                  Our Mission
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  To build a household of makers who share their gifts with the world, 
                  creating a marketplace where faith, creativity, and community thrive together.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-border shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Star className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-4">
                  Our Vision
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  A marketplace, a community, and one day, gatherings that bring creators 
                  together for workshops, retreats, and celebrations of faith-driven art.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-border shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-4">
                  Our Values
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Faith, Creativity, Integrity, and Community guide everything we do, 
                  from curating sellers to supporting our marketplace family.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Core Values Detail */}
          <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 lg:p-12 mb-16">
            <h2 className="font-display text-3xl font-bold text-foreground text-center mb-12">
              What Drives Us
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary text-xl">✝️</span>
                </div>
                <h4 className="font-semibold text-foreground mb-2">Faith</h4>
                <p className="text-muted-foreground text-sm">
                  Our foundation in faith guides our decisions and creates a welcoming space for believers
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary text-xl">🎨</span>
                </div>
                <h4 className="font-semibold text-foreground mb-2">Creativity</h4>
                <p className="text-muted-foreground text-sm">
                  We celebrate the divine gift of creativity in all its beautiful forms and expressions
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary text-xl">🤝</span>
                </div>
                <h4 className="font-semibold text-foreground mb-2">Integrity</h4>
                <p className="text-muted-foreground text-sm">
                  Honest, transparent business practices and authentic relationships with our community
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary text-xl">❤️</span>
                </div>
                <h4 className="font-semibold text-foreground mb-2">Community</h4>
                <p className="text-muted-foreground text-sm">
                  Supporting each other's growth and celebrating successes as a family
                </p>
              </div>
            </div>
          </div>

          {/* Future Vision */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative order-2 lg:order-1">
              <img
                src="https://images.unsplash.com/photo-1556761175-4b46a572b786?ixlib=rb-4.0.3&w=600&h=500&fit=crop"
                alt="Vision of future creative workshops and gatherings"
                className="rounded-2xl shadow-xl w-full h-auto"
              />
              <div className="absolute -top-6 -left-6 bg-card p-4 rounded-xl shadow-lg border border-border">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-primary" />
                  <span className="text-foreground font-semibold text-sm">Future Vision</span>
                </div>
              </div>
            </div>
            
            <div className="order-1 lg:order-2">
              <h2 className="font-display text-3xl font-bold text-foreground mb-6">
                Looking Ahead
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed mb-6">
                <p>
                  Our dream extends beyond the digital marketplace. We envision retreats where 
                  creators can disconnect from the world and reconnect with their calling, 
                  workshops that blend creative skills with spiritual growth, and gatherings 
                  that celebrate the intersection of art and faith.
                </p>
                <p>
                  We're building toward hosting creative conferences, establishing scholarship 
                  programs for emerging artists, and creating physical spaces where our 
                  community can come together to create, learn, and grow.
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground">Creative retreats and workshops</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground">Art & faith conferences</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground">Scholarship programs</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground">Physical creative spaces</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-6">
              Welcome to Our House
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              There's a place for you here, whether you're a creator looking to share your gifts, 
              a customer seeking meaningful purchases, or simply someone who believes in the 
              power of faith-driven creativity.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/marketplace">
                <Button size="lg" className="btn-hover" data-testid="button-explore-marketplace">
                  <ArrowRight className="mr-2 h-5 w-5" />
                  Explore Marketplace
                </Button>
              </Link>
              <Link href="/join">
                <Button size="lg" variant="outline" className="btn-hover" data-testid="button-join-community">
                  <Users className="mr-2 h-5 w-5" />
                  Join Our Community
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
