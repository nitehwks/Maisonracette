import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Copy, ExternalLink, Clock, CheckCircle, XCircle } from "lucide-react";

interface CryptoPaymentProps {
  orderData: {
    amount: number;
    sellerId: string;
    currency: string;
  };
  onSuccess: () => void;
}

interface CryptoPayment {
  paymentId: string;
  payAddress: string;
  payCurrency: string;
  payAmount: number;
  priceAmount: number;
  networkFee: number;
  validUntil: string;
}

export default function CryptoPayment({ orderData, onSuccess }: CryptoPaymentProps) {
  const { toast } = useToast();
  const [selectedCurrency, setSelectedCurrency] = useState<string>("");
  const [payment, setPayment] = useState<CryptoPayment | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>("waiting");
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);

  // Fetch available cryptocurrencies
  const { data: cryptocurrencies = [], isLoading: cryptoLoading } = useQuery<{ currencies: string[] }>({
    queryKey: ["/api/crypto/currencies"],
  });

  // Create crypto payment
  const createPayment = async () => {
    if (!selectedCurrency) {
      toast({
        title: "Currency Required",
        description: "Please select a cryptocurrency to proceed.",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingPayment(true);
    
    try {
      // First create the order
      const orderResponse = await apiRequest("POST", "/api/orders", {
        sellerId: orderData.sellerId,
        totalAmount: orderData.amount,
        paymentMethod: "crypto",
        paymentStatus: "pending"
      });
      
      const order = await orderResponse.json();

      // Then create the crypto payment
      const paymentResponse = await apiRequest("POST", "/api/crypto/create-payment", {
        orderId: order.id,
        priceAmount: orderData.amount,
        priceCurrency: orderData.currency,
        payCurrency: selectedCurrency.toLowerCase()
      });

      const paymentData = await paymentResponse.json();
      setPayment(paymentData);
      setPaymentStatus("waiting");

      toast({
        title: "Payment Created",
        description: "Send the exact amount to the provided address to complete your payment.",
      });

      // Start polling payment status
      startStatusPolling(paymentData.paymentId);
    } catch (error: any) {
      console.error("Error creating crypto payment:", error);
      toast({
        title: "Payment Creation Failed",
        description: error.message || "Failed to create crypto payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingPayment(false);
    }
  };

  // Poll payment status
  const startStatusPolling = (paymentId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await apiRequest("GET", `/api/crypto/payment-status/${paymentId}`);
        const status = await response.json();
        
        setPaymentStatus(status.payment_status);

        if (status.payment_status === "finished") {
          clearInterval(pollInterval);
          toast({
            title: "Payment Completed",
            description: "Your cryptocurrency payment has been confirmed!",
          });
          onSuccess();
        } else if (["failed", "refunded", "expired"].includes(status.payment_status)) {
          clearInterval(pollInterval);
          toast({
            title: "Payment Failed",
            description: "Your payment was not completed. Please try again.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error polling payment status:", error);
      }
    }, 10000); // Poll every 10 seconds

    // Stop polling after 30 minutes
    setTimeout(() => {
      clearInterval(pollInterval);
    }, 30 * 60 * 1000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Address copied to clipboard",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "waiting":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Waiting</Badge>;
      case "confirming":
        return <Badge variant="default"><Clock className="w-3 h-3 mr-1" />Confirming</Badge>;
      case "confirmed":
      case "sending":
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Processing</Badge>;
      case "finished":
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case "failed":
      case "expired":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getCurrencyIcon = (currency: string) => {
    const icons: { [key: string]: string } = {
      btc: "₿",
      eth: "Ξ",
      usdc: "$",
      usdt: "₮",
      bnb: "B",
      ltc: "Ł",
      doge: "Ð",
      ada: "₳",
      sol: "◎",
      matic: "⬟"
    };
    return icons[currency.toLowerCase()] || currency.toUpperCase();
  };

  if (cryptoLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!payment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pay with Cryptocurrency</CardTitle>
          <CardDescription>
            Choose your preferred cryptocurrency and we'll generate a payment address for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Select Cryptocurrency</label>
            <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
              <SelectTrigger data-testid="select-crypto-currency">
                <SelectValue placeholder="Choose cryptocurrency..." />
              </SelectTrigger>
              <SelectContent>
                {cryptocurrencies.currencies?.map((currency) => (
                  <SelectItem key={currency} value={currency}>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-lg">{getCurrencyIcon(currency)}</span>
                      <span>{currency.toUpperCase()}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Why Choose Crypto?</h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• Lower transaction fees (0.5% vs 3%+ for cards)</li>
              <li>• Fast, secure blockchain transactions</li>
              <li>• No chargebacks or payment disputes</li>
              <li>• Support for 300+ cryptocurrencies</li>
            </ul>
          </div>

          <Button 
            onClick={createPayment}
            disabled={!selectedCurrency || isCreatingPayment}
            className="w-full"
            data-testid="button-create-crypto-payment"
          >
            {isCreatingPayment ? "Creating Payment..." : "Create Payment"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Cryptocurrency Payment</CardTitle>
          {getStatusBadge(paymentStatus)}
        </div>
        <CardDescription>
          Send exactly {payment.payAmount} {payment.payCurrency.toUpperCase()} to complete your payment
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Payment Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="font-medium text-gray-600">Amount</label>
            <div className="font-mono text-lg">${payment.priceAmount}</div>
          </div>
          <div>
            <label className="font-medium text-gray-600">Pay Amount</label>
            <div className="font-mono text-lg">
              {payment.payAmount} {payment.payCurrency.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Payment Address */}
        <div>
          <label className="font-medium text-gray-600 mb-2 block">Payment Address</label>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <code className="flex-1 text-sm font-mono break-all" data-testid="text-payment-address">
              {payment.payAddress}
            </code>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(payment.payAddress)}
              data-testid="button-copy-address"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* QR Code placeholder - would show actual QR in production */}
        <div className="flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-center">
            <div className="w-32 h-32 bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-2">
              <span className="text-gray-500 text-sm">QR Code</span>
            </div>
            <p className="text-xs text-gray-500">Scan with crypto wallet</p>
          </div>
        </div>

        {/* Network Fee Info */}
        {payment.networkFee > 0 && (
          <div className="text-sm text-gray-600 bg-yellow-50 dark:bg-yellow-950 p-3 rounded-lg">
            <strong>Network Fee:</strong> {payment.networkFee} {payment.payCurrency.toUpperCase()}
            <br />
            <span className="text-xs">This fee is paid to the blockchain network, not to us.</span>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Payment Instructions</h4>
          <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li>1. Copy the payment address above</li>
            <li>2. Send exactly {payment.payAmount} {payment.payCurrency.toUpperCase()} to this address</li>
            <li>3. Wait for blockchain confirmation (usually 5-15 minutes)</li>
            <li>4. Your order will be processed automatically</li>
          </ol>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => setPayment(null)}
            data-testid="button-new-payment"
          >
            New Payment
          </Button>
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => window.open(`https://blockchain.com/explorer`, '_blank')}
            data-testid="button-view-blockchain"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View on Blockchain
          </Button>
        </div>

        {/* Status Updates */}
        {paymentStatus === "waiting" && (
          <div className="text-center text-sm text-gray-600">
            <Clock className="w-4 h-4 mx-auto mb-1" />
            Waiting for payment... This page will update automatically.
          </div>
        )}
        
        {paymentStatus === "confirming" && (
          <div className="text-center text-sm text-blue-600">
            <div className="animate-spin w-4 h-4 mx-auto mb-1 border-2 border-blue-600 border-t-transparent rounded-full" />
            Payment detected! Waiting for blockchain confirmation...
          </div>
        )}
      </CardContent>
    </Card>
  );
}