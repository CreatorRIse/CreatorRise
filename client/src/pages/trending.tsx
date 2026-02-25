import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { MiniChart } from "@/components/mini-chart";
import { TrendingUp, TrendingDown, Flame, ArrowRight } from "lucide-react";
import type { Creator } from "@shared/schema";

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

function generateChartData(price: number, change: number): number[] {
  const points = 20;
  const data: number[] = [];
  const startPrice = price / (1 + change / 100);
  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1);
    const noise = (Math.random() - 0.5) * price * 0.03;
    data.push(startPrice + (price - startPrice) * progress + noise);
  }
  data[data.length - 1] = price;
  return data;
}

export default function Trending() {
  const { data: creators, isLoading } = useQuery<Creator[]>({
    queryKey: ["/api/creators"],
  });

  const trendingCreators = (creators || [])
    .filter((c) => !c.comingSoon)
    .sort((a, b) => b.change24h - a.change24h);

  const topGainer = trendingCreators[0];

  return (
    <div className="min-h-screen">
      <div className="border-b border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-2">
            <Flame className="h-6 w-6 text-amber-500" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Trending Now</h1>
          </div>
          <p className="text-muted-foreground">
            Creators with the biggest gains and highest momentum
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-[200px] rounded-md" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[100px] rounded-md" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {topGainer && (
              <Link href={`/creator/${topGainer.id}`}>
                <Card className="mb-8 border-border/50 hover-elevate cursor-pointer" data-testid="card-top-gainer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant="default" className="text-xs">
                        <Flame className="h-3 w-3 mr-1" />
                        Top Gainer
                      </Badge>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                      <Avatar className="h-20 w-20 border-2 border-border/50">
                        <AvatarImage src={topGainer.imageUrl} alt={topGainer.name} />
                        <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                          {topGainer.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h2 className="text-xl sm:text-2xl font-bold">{topGainer.name}</h2>
                        <p className="text-muted-foreground">{topGainer.handle}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{formatNumber(topGainer.followers)} followers</span>
                          <span>{formatNumber(topGainer.monthlyViews)} monthly views</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold font-mono">${topGainer.price.toFixed(2)}</p>
                        <p className="text-lg font-semibold text-emerald-500 dark:text-emerald-400 flex items-center gap-1 justify-end">
                          <TrendingUp className="h-5 w-5" />
                          +{topGainer.change24h.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}

            <h3 className="text-lg font-semibold mb-4">All Trending</h3>
            <div className="space-y-3">
              {trendingCreators.map((creator, index) => {
                const isPositive = creator.change24h >= 0;
                const chartData = generateChartData(creator.price, creator.change24h);

                return (
                  <Link key={creator.id} href={`/creator/${creator.id}`}>
                    <Card
                      className="border-border/50 hover-elevate cursor-pointer"
                      data-testid={`card-trending-${creator.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-bold text-muted-foreground w-6 text-center shrink-0">
                            {index + 1}
                          </span>
                          <Avatar className="h-12 w-12 border border-border/50 shrink-0">
                            <AvatarImage src={creator.imageUrl} alt={creator.name} />
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">
                              {creator.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-semibold truncate">{creator.name}</h4>
                              {creator.trending && (
                                <Badge variant="default" className="text-xs">Hot</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{creator.handle}</p>
                          </div>
                          <div className="hidden sm:block shrink-0">
                            <MiniChart data={chartData} width={100} height={36} />
                          </div>
                          <div className="text-right shrink-0 ml-2">
                            <p className="font-bold font-mono">${creator.price.toFixed(2)}</p>
                            <p
                              className={`text-sm font-semibold flex items-center gap-1 justify-end ${
                                isPositive
                                  ? "text-emerald-500 dark:text-emerald-400"
                                  : "text-red-500 dark:text-red-400"
                              }`}
                            >
                              {isPositive ? (
                                <TrendingUp className="h-3.5 w-3.5" />
                              ) : (
                                <TrendingDown className="h-3.5 w-3.5" />
                              )}
                              {isPositive ? "+" : ""}{creator.change24h.toFixed(2)}%
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
