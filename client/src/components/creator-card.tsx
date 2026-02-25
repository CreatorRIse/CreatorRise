import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { TrendingUp, TrendingDown, Lock, Users, Eye } from "lucide-react";
import type { Creator } from "@shared/schema";

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

function formatPrice(price: number): string {
  return "$" + price.toFixed(2);
}

export function CreatorCard({ creator }: { creator: Creator }) {
  if (creator.comingSoon) {
    return (
      <Card className="group relative border-border/50">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{creator.name}</h3>
              <p className="text-sm text-muted-foreground">{creator.handle}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            <Badge variant="secondary" className="text-xs">
              Coming Soon
            </Badge>
            <Button variant="outline" size="sm" disabled data-testid={`button-notify-${creator.id}`}>
              Notify Me
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPositive = creator.change24h >= 0;

  return (
    <Link href={`/creator/${creator.id}`}>
      <Card
        className="group relative cursor-pointer border-border/50 hover-elevate transition-all duration-200"
        data-testid={`card-creator-${creator.id}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 border-2 border-border/50">
              <AvatarImage src={creator.imageUrl} alt={creator.name} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {creator.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-foreground truncate">{creator.name}</h3>
                {creator.trending && (
                  <Badge variant="default" className="text-xs">
                    Hot
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{creator.handle}</p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {formatNumber(creator.followers)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {formatNumber(creator.monthlyViews)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-2">
            <div>
              <p className="text-2xl font-bold tracking-tight font-mono" data-testid={`text-price-${creator.id}`}>
                {formatPrice(creator.price)}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">per share</p>
            </div>
            <div className="text-right">
              <div
                className={`flex items-center gap-1 text-sm font-semibold ${
                  isPositive
                    ? "text-emerald-500 dark:text-emerald-400"
                    : "text-red-500 dark:text-red-400"
                }`}
                data-testid={`text-change-${creator.id}`}
              >
                {isPositive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {isPositive ? "+" : ""}
                {creator.change24h.toFixed(2)}%
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">24h</p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-border/30">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Market Cap: <span className="font-medium text-foreground">{formatNumber(creator.marketCap)}</span></span>
              <Badge variant="outline" className="text-xs capitalize">
                {creator.category}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
