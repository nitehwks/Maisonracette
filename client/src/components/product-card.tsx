import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Download } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ProductWithSeller } from "@shared/schema";

interface ProductCardProps {
  product: ProductWithSeller;
  showSeller?: boolean;
}

export default function ProductCard({ product, showSeller = true }: ProductCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/cart", {
        productId: product.id,
        quantity: 1,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Added to cart!",
        description: `${product.title} has been added to your cart.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Failed to add to cart",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCartMutation.mutate();
  };

  return (
    <Card className="card-hover overflow-hidden shadow-lg border border-border">
      <Link href={`/product/${product.id}`} data-testid={`link-product-${product.id}`}>
        <div className="aspect-square overflow-hidden">
          <img
            src={product.images?.[0] || "/placeholder-product.jpg"}
            alt={product.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      </Link>
      
      <CardContent className="p-4">
        {showSeller && product.seller && (
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-medium" data-testid={`text-seller-${product.id}`}>
              {product.seller.name}
            </p>
            {product.isRacetteCollection && (
              <Badge variant="secondary" className="text-xs">
                Racette Collection
              </Badge>
            )}
          </div>
        )}
        
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-foreground mb-2 line-clamp-2 hover:text-primary transition-colors" data-testid={`text-title-${product.id}`}>
            {product.title}
          </h3>
        </Link>
        
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-primary" data-testid={`text-price-${product.id}`}>
            ${product.price}
          </p>
          
          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending || !product.inStock}
            className="btn-hover"
            data-testid={`button-add-cart-${product.id}`}
          >
            {addToCartMutation.isPending ? (
              "Adding..."
            ) : product.isDigital ? (
              <>
                <Download className="w-4 h-4 mr-1" />
                Add
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add
              </>
            )}
          </Button>
        </div>
        
        {!product.inStock && (
          <Badge variant="destructive" className="mt-2">
            Out of Stock
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
