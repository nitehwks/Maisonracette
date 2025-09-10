import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Home, Facebook, Instagram, Youtube } from "lucide-react";
import { SiPinterest } from "react-icons/si";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Footer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const subscribeMutation = useMutation({
    mutationFn: async (data: { name: string; email: string }) => {
      const response = await apiRequest("POST", "/api/newsletter", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Welcome to the Maison Letter!",
        description: "Thank you for subscribing. You'll receive inspiration and updates weekly.",
      });
      setName("");
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["/api/newsletter"] });
    },
    onError: () => {
      toast({
        title: "Subscription failed",
        description: "Please try again or contact us if the problem persists.",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter both your name and email address.",
        variant: "destructive",
      });
      return;
    }
    subscribeMutation.mutate({ name: name.trim(), email: email.trim() });
  };

  return (
    <>
      {/* Newsletter Section */}
      <section className="py-16 bg-gradient-primary text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Join the Maison Letter
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Receive inspiration, new releases, and stories of faith & creativity delivered to your inbox weekly.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 text-foreground bg-white"
                data-testid="input-newsletter-name"
              />
              <Input
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 text-foreground bg-white"
                data-testid="input-newsletter-email"
              />
              <Button
                type="submit"
                variant="secondary"
                className="px-6 py-3 font-semibold"
                disabled={subscribeMutation.isPending}
                data-testid="button-newsletter-subscribe"
              >
                {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>

            <p className="text-sm opacity-75 mt-4">
              We respect your privacy. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <img 
                  src="/attached_assets/BAC38B7A-8C2A-46A1-86A4-15C9DE99C290_L0_001_1756087929_transformed_1757515904410.png" 
                  alt="Maison Racette Logo" 
                  className="h-8 w-8 object-contain"
                />
                <span className="font-display text-xl font-semibold">Maison Racette</span>
              </div>
              <p className="text-gray-300 mb-4 max-w-md">
                A house built on faith, creativity, and community. Where every creator finds their home 
                and every piece tells a story of inspiration.
              </p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="sm" className="w-10 h-10 p-0 hover:bg-primary/20" data-testid="link-facebook">
                  <Facebook className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="w-10 h-10 p-0 hover:bg-primary/20" data-testid="link-instagram">
                  <Instagram className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="w-10 h-10 p-0 hover:bg-primary/20" data-testid="link-pinterest">
                  <SiPinterest className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="w-10 h-10 p-0 hover:bg-primary/20" data-testid="link-youtube">
                  <Youtube className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-about">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-marketplace">
                    Marketplace
                  </Link>
                </li>
                <li>
                  <Link href="/community" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-community">
                    Community
                  </Link>
                </li>
                <li>
                  <Link href="/join" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-join">
                    Join as Seller
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-faq">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-contact">
                    Contact
                  </Link>
                </li>
                <li>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-shipping">
                    Shipping Info
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-returns">
                    Returns
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-guidelines">
                    Seller Guidelines
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-footer-privacy">
                    Privacy Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 pt-8 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-gray-300 text-sm">© 2024 Maison Racette. All rights reserved.</p>
            <p className="text-gray-300 text-sm">
              Made with ❤️ and faith
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
