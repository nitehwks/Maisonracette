import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Users, DollarSign, Star, Upload, Send } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertSellerApplicationSchema } from "@shared/schema";
import type { InsertSellerApplication } from "@shared/schema";

const formSchema = insertSellerApplicationSchema.extend({
  sampleImages: insertSellerApplicationSchema.shape.sampleImages.default([]),
});

export default function Join() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertSellerApplication>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      bio: "",
      productType: "",
      sampleImages: [],
      message: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: InsertSellerApplication) => {
      const response = await apiRequest("POST", "/api/apply", data);
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Application submitted!",
        description: "We'll review your application and get back to you within 5-7 business days.",
      });
    },
    onError: () => {
      toast({
        title: "Submission failed",
        description: "Please try again or contact us if the problem persists.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSellerApplication) => {
    submitMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="max-w-2xl mx-auto text-center border border-border shadow-lg">
            <CardContent className="p-12">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h1 className="font-display text-3xl font-bold text-foreground mb-4">
                Application Submitted!
              </h1>
              <p className="text-lg text-muted-foreground mb-6">
                Thank you for your interest in joining Maison Racette. We'll carefully review 
                your application and get back to you within 5-7 business days.
              </p>
              <p className="text-muted-foreground mb-8">
                In the meantime, feel free to explore our marketplace and connect with our community.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => setIsSubmitted(false)} variant="outline" data-testid="button-submit-another">
                  Submit Another Application
                </Button>
                <Button data-testid="button-explore-marketplace">
                  Explore Marketplace
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <Users className="h-12 w-12 text-primary mr-4" />
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                Join Maison Racette
              </h1>
            </div>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              Become part of our community of artisans and storytellers. Share your gifts with a 
              marketplace that values faith, creativity, and authentic craftsmanship.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Users className="w-4 h-4 mr-2" />
                Faith-Centered Community
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <DollarSign className="w-4 h-4 mr-2" />
                Fair Commission
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Star className="w-4 h-4 mr-2" />
                Quality Standards
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-6xl mx-auto">
          {/* How It Works */}
          <section className="mb-16">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-lg text-muted-foreground">
                Join our community in three simple steps
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-lg">1. Apply to Join</h3>
                <p className="text-muted-foreground">Share your story and creative work with us</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-lg">2. Set Up Your Shop</h3>
                <p className="text-muted-foreground">Create your unique storefront within our house</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary text-2xl">❤️</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-lg">3. Share Your Work</h3>
                <p className="text-muted-foreground">Touch hearts and earn income through your creativity</p>
              </div>
            </div>
          </section>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Benefits */}
            <div>
              <Card className="border border-border shadow-lg">
                <CardHeader>
                  <CardTitle className="font-display text-2xl">Why Join Maison Racette?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">Faith-Centered Community</h4>
                      <p className="text-muted-foreground text-sm">Connect with creators who share your values and beliefs</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">Fair Commission (85-90%)</h4>
                      <p className="text-muted-foreground text-sm">Keep most of your sales revenue with transparent pricing</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">Marketing Support</h4>
                      <p className="text-muted-foreground text-sm">Featured spotlights and promotional opportunities</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">Quality Standards</h4>
                      <p className="text-muted-foreground text-sm">Curated marketplace maintaining excellence and authenticity</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">Seller Resources</h4>
                      <p className="text-muted-foreground text-sm">Access to workshops, community forums, and business guidance</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Application Form */}
            <div>
              <Card className="border border-border shadow-lg">
                <CardHeader>
                  <CardTitle className="font-display text-2xl">Seller Application</CardTitle>
                  <p className="text-muted-foreground">
                    Tell us about yourself and your creative work
                  </p>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Your full name" {...field} data-testid="input-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="your.email@example.com" {...field} data-testid="input-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="productType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>What do you create? *</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Watercolor paintings, handmade jewelry, digital art" {...field} data-testid="input-product-type" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tell us your story *</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Share your creative journey, what inspires you, and how your faith influences your work..."
                                className="min-h-[120px]"
                                {...field}
                                data-testid="textarea-bio"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Additional Message (Optional)</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Anything else you'd like us to know about your work or application..."
                                className="min-h-[80px]"
                                {...field}
                                data-testid="textarea-message"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="bg-muted/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Note:</strong> Sample images can be shared during the review process. 
                          Focus on telling your story in the application above.
                        </p>
                      </div>

                      <Button
                        type="submit"
                        className="w-full btn-hover"
                        size="lg"
                        disabled={submitMutation.isPending}
                        data-testid="button-submit-application"
                      >
                        {submitMutation.isPending ? (
                          "Submitting Application..."
                        ) : (
                          <>
                            <Send className="mr-2 h-5 w-5" />
                            Submit Application
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Guidelines */}
          <section className="mt-16">
            <Card className="border border-border shadow-lg">
              <CardHeader>
                <CardTitle className="font-display text-2xl">Seller Guidelines</CardTitle>
                <p className="text-muted-foreground">
                  What we look for in Maison Racette creators
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Quality Standards</h4>
                    <ul className="space-y-2 text-muted-foreground text-sm">
                      <li>• High-quality, handmade or artisan-created products</li>
                      <li>• Professional photography and product descriptions</li>
                      <li>• Attention to detail in craftsmanship</li>
                      <li>• Unique or meaningful creative work</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Values Alignment</h4>
                    <ul className="space-y-2 text-muted-foreground text-sm">
                      <li>• Respect for faith-based community values</li>
                      <li>• Commitment to authentic, honest business practices</li>
                      <li>• Positive contribution to our community atmosphere</li>
                      <li>• Willingness to support fellow creators</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
