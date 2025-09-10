import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowRight } from "lucide-react";
import type { BlogPost } from "@shared/schema";

interface BlogCardProps {
  post: BlogPost;
}

export default function BlogCard({ post }: BlogCardProps) {
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "faith":
        return "bg-primary/10 text-primary";
      case "creator-story":
        return "bg-accent/10 text-accent";
      case "tutorial":
        return "bg-secondary/50 text-secondary-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "faith":
        return "Faith";
      case "creator-story":
        return "Creator Story";
      case "tutorial":
        return "Tutorial";
      default:
        return category;
    }
  };

  return (
    <Card className="card-hover overflow-hidden shadow-lg border border-border">
      <Link href={`/community/${post.slug}`} data-testid={`link-blog-${post.id}`}>
        {post.image && (
          <div className="aspect-video overflow-hidden">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
      </Link>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <Badge className={getCategoryColor(post.category)} data-testid={`badge-category-${post.id}`}>
            {getCategoryLabel(post.category)}
          </Badge>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="w-4 h-4 mr-1" />
            <span data-testid={`text-date-${post.id}`}>
              {formatDate(post.createdAt!)}
            </span>
          </div>
        </div>
        
        <Link href={`/community/${post.slug}`}>
          <h3 className="font-display text-xl font-semibold text-foreground mb-3 line-clamp-2 hover:text-primary transition-colors" data-testid={`text-title-${post.id}`}>
            {post.title}
          </h3>
        </Link>
        
        {post.excerpt && (
          <p className="text-muted-foreground mb-4 line-clamp-3" data-testid={`text-excerpt-${post.id}`}>
            {post.excerpt}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground" data-testid={`text-author-${post.id}`}>
            by {post.author}
          </span>
          
          <Link
            href={`/community/${post.slug}`}
            className="inline-flex items-center text-primary font-medium hover:text-primary/80 transition-colors text-sm"
            data-testid={`link-read-more-${post.id}`}
          >
            Read More
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
