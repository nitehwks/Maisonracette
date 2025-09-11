import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PayPalButton from "@/components/PayPalButton";
import CryptoPayment from "@/components/crypto-payment";
import { useLocation } from 'wouter';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || import.meta.env.TESTING_VITE_STRIPE_PUBLIC_KEY;

let stripePromise: Promise<any> | null = null;
let stripeConfigError: string | null = null;

if (!stripePublicKey) {
  stripeConfigError = 'Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY or TESTING_VITE_STRIPE_PUBLIC_KEY';
  console.error(stripeConfigError);
} else if (stripePublicKey.startsWith('sk_')) {
  stripeConfigError = 'Invalid Stripe configuration: Secret key detected in frontend environment. Please use a publishable key (starts with pk_) for VITE_STRIPE_PUBLIC_KEY or TESTING_VITE_STRIPE_PUBLIC_KEY.';
  console.error(stripeConfigError);
} else if (!stripePublicKey.startsWith('pk_')) {
  stripeConfigError = 'Warning: Stripe key does not start with pk_. Please ensure you are using a valid publishable key.';
  console.warn(stripeConfigError);
  // Still try to load Stripe even with warning
  stripePromise = loadStripe(stripePublicKey);
} else {
  // Valid publishable key
  stripePromise = loadStripe(stripePublicKey);
}

const CheckoutForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/checkout/success",
      },
      redirect: "if_required"
    });

    if (error) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "Thank you for your purchase!",
      });
      onSuccess();
    }
    
    setIsProcessing(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full"
        data-testid="button-submit-payment"
      >
        {isProcessing ? "Processing..." : "Pay Now"}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [, navigate] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [feeBreakdown, setFeeBreakdown] = useState<any>(null);
  const [activePaymentMethod, setActivePaymentMethod] = useState("card");
  const { toast } = useToast();

  // Mock data - in real app this would come from cart/order state
  const orderData = {
    amount: 150.00,
    sellerId: "655feaac-e58d-474c-864b-bc7eb5785291", // Sample seller ID
    currency: "USD"
  };

  useEffect(() => {
    if (activePaymentMethod === "card") {
      // Create PaymentIntent for Stripe
      apiRequest("POST", "/api/create-payment-intent", { 
        amount: orderData.amount,
        sellerId: orderData.sellerId 
      })
        .then((res) => res.json())
        .then((data) => {
          setClientSecret(data.clientSecret);
          setFeeBreakdown(data.feeBreakdown);
        })
        .catch((error) => {
          console.error("Error creating payment intent:", error);
          toast({
            title: "Error",
            description: "Failed to initialize payment",
            variant: "destructive"
          });
        });
    }
  }, [activePaymentMethod, orderData.sellerId]);

  const handlePaymentSuccess = () => {
    navigate("/checkout/success");
  };

  if (activePaymentMethod === "card" && !clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-muted-foreground">Choose your preferred payment method</p>
        </div>

        {/* Order Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Order Total</span>
                <span>${orderData.amount.toFixed(2)}</span>
              </div>
              {feeBreakdown && (
                <>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Platform Fee ({feeBreakdown.feeRate}%)</span>
                    <span>${parseFloat(feeBreakdown.platformFee).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Seller Amount</span>
                    <span>${parseFloat(feeBreakdown.sellerAmount).toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activePaymentMethod} onValueChange={setActivePaymentMethod}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="card" data-testid="tab-card">Card</TabsTrigger>
                <TabsTrigger value="paypal" data-testid="tab-paypal">PayPal</TabsTrigger>
                <TabsTrigger value="bank" data-testid="tab-bank">Bank</TabsTrigger>
                <TabsTrigger value="crypto" data-testid="tab-crypto">Crypto</TabsTrigger>
              </TabsList>
              
              <TabsContent value="card" className="mt-6">
                {clientSecret && (
                  stripeConfigError ? (
                    <div className="text-center py-8 text-red-600">
                      <p className="mb-2">Stripe payment is currently unavailable.</p>
                      <p className="text-sm text-gray-600">{stripeConfigError}</p>
                    </div>
                  ) : (
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <CheckoutForm onSuccess={handlePaymentSuccess} />
                    </Elements>
                  )
                )}
              </TabsContent>
              
              <TabsContent value="paypal" className="mt-6">
                <div className="text-center">
                  <PayPalButton
                    amount={orderData.amount.toString()}
                    currency={orderData.currency}
                    intent="capture"
                  />
                  <p className="text-sm text-muted-foreground mt-4">
                    Click the PayPal button above to continue with PayPal checkout
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="bank" className="mt-6">
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">Bank transfer payments coming soon</p>
                  <Button variant="outline" disabled>
                    Bank Transfer (Coming Soon)
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="crypto" className="mt-6">
                <CryptoPayment 
                  orderData={orderData}
                  onSuccess={handlePaymentSuccess}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}