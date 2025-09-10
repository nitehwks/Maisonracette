import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HelpCircle, Search, MessageCircle, Package, CreditCard, Users, Shield } from "lucide-react";
import { Link } from "wouter";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // General Questions
  {
    id: "what-is-maison-racette",
    question: "What is Maison Racette?",
    answer: "Maison Racette is a faith-driven creative marketplace where artists, writers, and makers can share their handcrafted goods, digital downloads, and inspired creations. We're more than just a marketplace - we're a community built on faith, creativity, and authentic relationships.",
    category: "general"
  },
  {
    id: "how-does-it-work",
    question: "How does the marketplace work?",
    answer: "Creators apply to join our curated community, set up their shops, and list their products. Customers can browse, purchase, and connect with sellers. We handle the platform, payment processing, and community support while sellers focus on creating beautiful work.",
    category: "general"
  },
  {
    id: "what-makes-different",
    question: "What makes Maison Racette different from other marketplaces?",
    answer: "We're built on faith-centered values with a focus on authentic community. Our sellers are carefully curated for quality and values alignment. We offer fair commission rates, personalized support, and create meaningful connections between creators and customers who appreciate handmade, faith-inspired work.",
    category: "general"
  },

  // Ordering & Shipping
  {
    id: "how-to-order",
    question: "How do I place an order?",
    answer: "Browse our marketplace, add items to your cart, and proceed to checkout. You can pay securely with credit card or PayPal. You'll receive order confirmation and tracking information via email.",
    category: "orders"
  },
  {
    id: "shipping-times",
    question: "How long does shipping take?",
    answer: "Shipping times vary by seller and product type. Physical items typically ship within 3-5 business days and arrive within 5-10 business days depending on location. Digital downloads are available immediately after purchase.",
    category: "orders"
  },
  {
    id: "international-shipping",
    question: "Do you ship internationally?",
    answer: "Many of our sellers offer international shipping, though availability varies by product and seller. International shipping costs and delivery times will be calculated at checkout based on your location.",
    category: "orders"
  },
  {
    id: "track-order",
    question: "How can I track my order?",
    answer: "Once your order ships, you'll receive a tracking number via email. You can use this to track your package through the shipping carrier's website. For questions about your order status, contact the seller directly or reach out to our support team.",
    category: "orders"
  },

  // Payment & Returns
  {
    id: "payment-methods",
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, MasterCard, American Express, Discover) and PayPal. All payments are processed securely through our payment partners.",
    category: "payment"
  },
  {
    id: "return-policy",
    question: "What is your return policy?",
    answer: "Return policies vary by seller and product type. Digital downloads are generally non-returnable. For physical items, most sellers offer returns within 14-30 days if items arrive damaged or significantly different from description. Check individual product pages for specific return policies.",
    category: "payment"
  },
  {
    id: "refunds",
    question: "How do refunds work?",
    answer: "Refunds are processed according to individual seller policies. If approved, refunds typically take 3-5 business days to appear in your account. For issues with orders, contact the seller first. If unresolved, our support team can help mediate.",
    category: "payment"
  },

  // Selling
  {
    id: "how-to-sell",
    question: "How can I become a seller on Maison Racette?",
    answer: "Start by filling out our seller application form. We'll review your work, story, and alignment with our community values. If approved, you'll receive access to set up your shop, upload products, and start selling. The process typically takes 5-7 business days.",
    category: "selling"
  },
  {
    id: "seller-fees",
    question: "What are the seller fees?",
    answer: "We keep our fees low to support creators. Sellers keep 85-90% of their sales revenue, with Maison Racette taking a 10-15% commission. There are no listing fees or monthly charges. Payment processing fees are separate and handled by our payment partners.",
    category: "selling"
  },
  {
    id: "what-can-sell",
    question: "What types of products can I sell?",
    answer: "We welcome handmade items, digital downloads, art prints, journals, books, faith-inspired products, and other creative works. All products must align with our community values and meet our quality standards. We don't allow mass-produced items or products that conflict with our faith-centered mission.",
    category: "selling"
  },
  {
    id: "seller-support",
    question: "What support do sellers receive?",
    answer: "Sellers get access to our community forum, regular check-ins from our team, featured spotlight opportunities, marketing support, and resources for growing their creative businesses. We also provide guidance on product photography, writing descriptions, and pricing strategies.",
    category: "selling"
  },

  // Account & Security
  {
    id: "create-account",
    question: "Do I need an account to make purchases?",
    answer: "Yes, you'll need to create an account to make purchases, track orders, and save your favorite items. Creating an account is free and only takes a minute. You can also sign up for our newsletter to receive updates and special offers.",
    category: "account"
  },
  {
    id: "secure-info",
    question: "Is my personal information secure?",
    answer: "Absolutely. We use industry-standard encryption and security measures to protect your personal and payment information. We never store credit card details on our servers, and we don't share your information with third parties without your consent.",
    category: "account"
  },
  {
    id: "forgot-password",
    question: "What if I forget my password?",
    answer: "You can reset your password by clicking 'Forgot Password' on the login page. We'll send you a secure reset link via email. If you continue having trouble accessing your account, contact our support team for assistance.",
    category: "account"
  }
];

const categories = [
  { value: "all", label: "All Questions", icon: HelpCircle },
  { value: "general", label: "General", icon: MessageCircle },
  { value: "orders", label: "Orders & Shipping", icon: Package },
  { value: "payment", label: "Payment & Returns", icon: CreditCard },
  { value: "selling", label: "Selling", icon: Users },
  { value: "account", label: "Account & Security", icon: Shield },
];

export default function FAQ() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFAQs = faqData.filter((faq) => {
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <HelpCircle className="h-12 w-12 text-primary mr-4" />
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                Frequently Asked Questions
              </h1>
            </div>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              Find answers to common questions about Maison Racette, our marketplace, 
              ordering, selling, and community guidelines.
            </p>
            
            {/* Search */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search FAQ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 h-12 text-lg"
                data-testid="input-faq-search"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Category Navigation */}
          <div className="mb-12">
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <Button
                    key={category.value}
                    variant={selectedCategory === category.value ? "default" : "outline"}
                    onClick={() => setSelectedCategory(category.value)}
                    className="rounded-full"
                    data-testid={`button-category-${category.value}`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {category.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* FAQ Count */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-sm">
                {filteredFAQs.length} {filteredFAQs.length === 1 ? "question" : "questions"}
              </Badge>
              {searchQuery && (
                <Badge variant="secondary" className="text-sm">
                  Search: "{searchQuery}"
                </Badge>
              )}
            </div>
            
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchQuery("")}
                data-testid="button-clear-search"
              >
                Clear Search
              </Button>
            )}
          </div>

          {/* FAQ Items */}
          {filteredFAQs.length > 0 ? (
            <Card className="border border-border shadow-lg">
              <CardContent className="p-0">
                <Accordion type="single" collapsible className="w-full">
                  {filteredFAQs.map((faq, index) => (
                    <AccordionItem 
                      key={faq.id} 
                      value={faq.id}
                      className={index === filteredFAQs.length - 1 ? "border-b-0" : ""}
                    >
                      <AccordionTrigger 
                        className="px-6 py-4 text-left hover:bg-muted/50 data-testid={`trigger-faq-${faq.id}`}"
                      >
                        <span className="font-semibold text-foreground pr-4">
                          {faq.question}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <p className="text-muted-foreground leading-relaxed" data-testid={`content-faq-${faq.id}`}>
                          {faq.answer}
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
                No questions found
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {searchQuery 
                  ? `No FAQ items match "${searchQuery}". Try different search terms or browse by category.`
                  : "No questions are available in this category."
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {searchQuery && (
                  <Button
                    variant="outline"
                    onClick={() => setSearchQuery("")}
                    data-testid="button-clear-search-empty"
                  >
                    Clear Search
                  </Button>
                )}
                <Button
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  data-testid="button-view-all-faq"
                >
                  View All Questions
                </Button>
              </div>
            </div>
          )}

          {/* Contact Section */}
          <div className="mt-16 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 text-center">
            <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
              Still have questions?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Can't find the answer you're looking for? Our friendly support team is here to help. 
              Reach out and we'll get back to you as soon as possible.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="btn-hover" data-testid="button-contact-support">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Contact Support
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="btn-hover" data-testid="button-email-direct">
                Email us directly
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
