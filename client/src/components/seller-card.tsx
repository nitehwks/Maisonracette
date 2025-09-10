import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ExternalLink } from "lucide-react";
import type { Seller } from "@shared/schema";

interface SellerCardProps {
  seller: Seller;
}

export default function SellerCard({ seller }: SellerCardProps) {
  return (
    <Card className="card-hover overflow-hidden shadow-lg border border-border">
      {seller.bannerImage && (
        <div className="h-32 overflow-hidden">
          <img
            src={seller.bannerImage}
            alt={`${seller.name} banner`}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <CardContent className="p-6">
        <div className="flex items-start space-x-4 mb-4">
          <Avatar className="w-16 h-16 border-2 border-primary/20">
            <AvatarImage src={seller.profileImage} alt={seller.name} />
            <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
              {seller.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <h3 className="font-display text-xl font-semibold text-foreground mb-1" data-testid={`text-seller-name-${seller.id}`}>
              {seller.name}
            </h3>
            
            {seller.socialLinks && Object.keys(seller.socialLinks).length > 0 && (
              <div className="flex space-x-2">
                {Object.entries(seller.socialLinks).map(([platform, handle]) => (
                  <span key={platform} className="text-sm text-muted-foreground">
                    {handle}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {seller.bio && (
          <p className="text-muted-foreground mb-4 line-clamp-3" data-testid={`text-seller-bio-${seller.id}`}>
            {seller.bio}
          </p>
        )}
        
        <Link href={`/seller/${seller.id}`}>
          <Button className="w-full btn-hover" data-testid={`button-visit-shop-${seller.id}`}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Visit Shop
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
