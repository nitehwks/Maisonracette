import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  Star, 
  Award, 
  Palette, 
  Mail,
  ExternalLink
} from "lucide-react";

export default function Landing() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const handleNewsletterSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !name) {
      toast({
        title: "Missing Information",
        description: "Please enter both your name and email address.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email }),
        credentials: 'include',
      });

      if (response.ok) {
        toast({
          title: "Welcome to the Collector's Circle!",
          description: "You'll receive early access to new releases and exclusive drops.",
        });
        setEmail("");
        setName("");
      } else {
        throw new Error('Failed to subscribe');
      }
    } catch (error) {
      toast({
        title: "Subscription Failed",
        description: "Please try again later or contact support.",
        variant: "destructive",
      });
    }
  };

  // Sample artworks for the gallery preview
  const featuredArtworks = [
    { 
      id: "1", 
      title: "Forest Whispers", 
      tagline: "Limited Edition Available",
      type: "print"
    },
    { 
      id: "2", 
      title: "Cosmic Bloom", 
      tagline: "Instant Download",
      type: "digital"
    },
    { 
      id: "3", 
      title: "Mountain Spirit", 
      tagline: "Limited Edition Available",
      type: "print"
    },
    { 
      id: "4", 
      title: "Ethereal Valley", 
      tagline: "Instant Download",
      type: "digital"
    },
    { 
      id: "5", 
      title: "Aurora Dreams", 
      tagline: "Limited Edition Available",
      type: "print"
    },
    { 
      id: "6", 
      title: "Nature's Portal", 
      tagline: "Instant Download",
      type: "digital"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative container mx-auto px-4 py-24 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Nature Captured.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                Spirit Preserved.
              </span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-200 leading-relaxed">
              Art by Stephen Racette — available as limited edition prints or instant digital downloads.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild 
                size="lg" 
                className="text-lg px-8 py-6"
                data-testid="button-shop-prints"
              >
                <Link href="/marketplace">
                  <Award className="h-5 w-5 mr-2" />
                  Shop Prints
                </Link>
              </Button>
              <Button 
                asChild 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-6 bg-white/10 border-white/20 text-white hover:bg-white/20"
                data-testid="button-download-instantly"
              >
                <Link href="/marketplace">
                  <Download className="h-5 w-5 mr-2" />
                  Download Instantly
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Art Preview Gallery */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Artworks</h2>
            <p className="text-lg text-muted-foreground">
              Discover the intersection of nature, fantasy, and sci-fi
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {featuredArtworks.map((artwork) => (
              <Card 
                key={artwork.id} 
                className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
                data-testid={`artwork-card-${artwork.id}`}
              >
                <CardHeader className="p-0">
                  <div className="aspect-square bg-gradient-to-br from-green-200 to-blue-300 dark:from-green-800 dark:to-blue-800 rounded-t-lg flex items-center justify-center">
                    <Palette className="h-16 w-16 text-green-600 dark:text-green-400" />
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <CardTitle className="mb-2">{artwork.title}</CardTitle>
                  <CardDescription className="mb-4">
                    <Badge variant={artwork.type === "print" ? "default" : "secondary"}>
                      {artwork.tagline}
                    </Badge>
                  </CardDescription>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      data-testid={`button-collect-${artwork.id}`}
                    >
                      Collect Print
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      data-testid={`button-download-${artwork.id}`}
                    >
                      Download Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Limited Editions Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Signed & Numbered Limited Edition Prints
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Own a piece of Stephen Racette's art in museum-quality print form. Every limited edition comes 
              signed, numbered, and with a Certificate of Authenticity — ensuring your art is a true collectible.
            </p>
            <Button 
              asChild 
              size="lg" 
              className="text-lg px-8 py-6"
              data-testid="button-shop-limited-editions"
            >
              <Link href="/marketplace">
                <Award className="h-5 w-5 mr-2" />
                Shop Limited Editions
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Instant Downloads Section */}
      <section className="py-16 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Instant Art for Your World
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Bring Stephen Racette's nature-inspired artwork into your space instantly. Digital downloads are 
              available in high-resolution (8,000 × 8,000) for use as wallpapers, screen displays, or personal printing.
            </p>
            <Button 
              asChild 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6"
              data-testid="button-browse-digital-downloads"
            >
              <Link href="/marketplace">
                <Download className="h-5 w-5 mr-2" />
                Browse Digital Downloads
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Collector's Circle */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Join the Collector's Circle
            </h2>
            <p className="text-lg text-gray-300 mb-8">
              Get early access to new releases, exclusive digital drops, and seasonal collections.
            </p>
            
            <form onSubmit={handleNewsletterSignup} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  data-testid="input-collector-name"
                />
                <Input
                  type="email"
                  placeholder="Your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  data-testid="input-collector-email"
                />
              </div>
              <Button 
                type="submit" 
                size="lg" 
                className="w-full sm:w-auto text-lg px-8 py-6"
                data-testid="button-join-collector-circle"
              >
                <Mail className="h-5 w-5 mr-2" />
                Join Now
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Why Choose My Art */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Why Choose My Art?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Two Ways to Collect</h3>
              <p className="text-muted-foreground">
                Choose limited edition prints or instant digital downloads.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3">High-Resolution Mastery</h3>
              <p className="text-muted-foreground">
                Every work created at 8,000 × 8,000 pixels.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Palette className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Unique Vision</h3>
              <p className="text-muted-foreground">
                Nature, fantasy, and sci-fi influences blended into one style.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call-to-Action */}
      <section className="py-16 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            Bring Nature's Spirit Into Your Space Today
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg" 
              className="text-lg px-8 py-6"
              data-testid="button-final-shop-prints"
            >
              <Link href="/marketplace">
                <Award className="h-5 w-5 mr-2" />
                Shop Prints
              </Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-6 bg-white/10 border-white/20 text-white hover:bg-white/20"
              data-testid="button-final-download-instantly"
            >
              <Link href="/marketplace">
                <Download className="h-5 w-5 mr-2" />
                Download Instantly
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}