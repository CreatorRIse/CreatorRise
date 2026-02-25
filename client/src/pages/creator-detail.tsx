import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvestDialog } from "@/components/invest-dialog";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  DollarSign,
  BarChart3,
  ArrowLeft,
  ExternalLink,
  Share2,
  Wallet,
} from "lucide-react";
import { SiYoutube, SiTwitch, SiX, SiInstagram, SiTiktok } from "react-icons/si";
import { useWallet } from "@/components/wallet-provider";
import type { Creator, PriceHistory, Investment } from "@shared/schema";

function KickIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M1.333 0v24h5.338V14.291L12 20.007h7.334L12.015 12l7.319-8.007H12L6.671 9.709V0z" />
    </svg>
  );
}

const creatorSocials: Record<string, { platform: string; url: string; icon: any }[]> = {
  "Clavicular": [
    { platform: "Kick", url: "https://kick.com/clavicular", icon: KickIcon },
    { platform: "X", url: "https://x.com/clavicular", icon: SiX },
    { platform: "YouTube", url: "https://youtube.com/@clavicular", icon: SiYoutube },
    { platform: "TikTok", url: "https://tiktok.com/@clavicular", icon: SiTiktok },
    { platform: "Instagram", url: "https://instagram.com/clavicular", icon: SiInstagram },
  ],
  "MrBeast": [
    { platform: "YouTube", url: "https://youtube.com/@MrBeast", icon: SiYoutube },
    { platform: "X", url: "https://x.com/MrBeast", icon: SiX },
    { platform: "Instagram", url: "https://instagram.com/mrbeast", icon: SiInstagram },
    { platform: "TikTok", url: "https://tiktok.com/@mrbeast", icon: SiTiktok },
  ],
  "Adin Ross": [
    { platform: "Kick", url: "https://kick.com/adinross", icon: KickIcon },
    { platform: "X", url: "https://x.com/aaboross", icon: SiX },
    { platform: "YouTube", url: "https://youtube.com/@AdinRoss", icon: SiYoutube },
    { platform: "Instagram", url: "https://instagram.com/adinross", icon: SiInstagram },
    { platform: "TikTok", url: "https://tiktok.com/@adinross", icon: SiTiktok },
  ],
  "JasonTheWeen": [
    { platform: "YouTube", url: "https://youtube.com/@JasonTheWeen", icon: SiYoutube },
    { platform: "X", url: "https://x.com/JasonTheWeen", icon: SiX },
    { platform: "TikTok", url: "https://tiktok.com/@jasontheween", icon: SiTiktok },
    { platform: "Instagram", url: "https://instagram.com/jasontheween", icon: SiInstagram },
  ],
  "Kai Cenat": [
    { platform: "Twitch", url: "https://twitch.tv/kaicenat", icon: SiTwitch },
    { platform: "X", url: "https://x.com/KaiCenat", icon: SiX },
    { platform: "YouTube", url: "https://youtube.com/@KaiCenat", icon: SiYoutube },
    { platform: "Instagram", url: "https://instagram.com/kaicenat", icon: SiInstagram },
    { platform: "TikTok", url: "https://tiktok.com/@kaicenat", icon: SiTiktok },
  ],
  "IShowSpeed": [
    { platform: "YouTube", url: "https://youtube.com/@IShowSpeed", icon: SiYoutube },
    { platform: "X", url: "https://x.com/IShowSpeed", icon: SiX },
    { platform: "Instagram", url: "https://instagram.com/ishowspeed", icon: SiInstagram },
    { platform: "TikTok", url: "https://tiktok.com/@ishowspeed", icon: SiTiktok },
  ],
};

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

function PriceChart({ data }: { data: PriceHistory[] }) {
  const chartData = useMemo(() => {
    if (!data || data.length < 2) return [];
    return data.map((p) => p.price);
  }, [data]);

  if (chartData.length < 2) {
    return (
      <div className="h-[200px] sm:h-[280px] flex items-center justify-center text-muted-foreground text-sm">
        Chart data loading...
      </div>
    );
  }

  const min = Math.min(...chartData);
  const max = Math.max(...chartData);
  const range = max - min || 1;
  const width = 800;
  const height = 280;
  const isPositive = chartData[chartData.length - 1] >= chartData[0];
  const strokeColor = isPositive ? "#10b981" : "#ef4444";

  const stepX = width / (chartData.length - 1);
  const points = chartData.map((val, i) => {
    const x = i * stepX;
    const y = height - 20 - ((val - min) / range) * (height - 40);
    return { x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[200px] sm:h-[280px]"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#chartGradient)" />
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="5"
          fill={strokeColor}
          stroke="white"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  subValue,
  color,
}: {
  icon: any;
  label: string;
  value: string;
  subValue?: string;
  color: string;
}) {
  return (
    <div className="rounded-md border border-border/50 bg-card/50 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-4 w-4 ${color}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="text-lg font-bold font-mono">{value}</p>
      {subValue && (
        <p className="text-xs text-muted-foreground mt-0.5">{subValue}</p>
      )}
    </div>
  );
}


export default function CreatorDetail() {
  const [, params] = useRoute("/creator/:id");
  const creatorId = params?.id;
  const [investOpen, setInvestOpen] = useState(false);
  const { connected, address } = useWallet();

  const { data: creator, isLoading } = useQuery<Creator>({
    queryKey: ["/api/creators", creatorId],
    enabled: !!creatorId,
  });

  const { data: priceHistory } = useQuery<PriceHistory[]>({
    queryKey: ["/api/creators", creatorId, "price-history"],
    enabled: !!creatorId,
  });

  const { data: recentInvestments } = useQuery<Investment[]>({
    queryKey: ["/api/creators", creatorId, "investments"],
    enabled: !!creatorId,
  });


  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-[300px] rounded-md" />
            <Skeleton className="h-[200px] rounded-md" />
          </div>
          <Skeleton className="h-[400px] rounded-md" />
        </div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Creator not found</h2>
        <Link href="/explore">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Explore
          </Button>
        </Link>
      </div>
    );
  }

  const isPositive = creator.change24h >= 0;
  const platformIcon = creator.platform.toLowerCase().includes("twitch") ? SiTwitch : SiYoutube;
  const PlatformIcon = platformIcon;

  return (
    <div className="min-h-screen">
      <div className="border-b border-border/50 bg-card/30">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/explore">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back
            </Button>
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-start gap-4 sm:gap-6">
              <Avatar className="h-16 w-16 sm:h-20 sm:w-20 border-2 border-border/50">
                <AvatarImage src={creator.imageUrl} alt={creator.name} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                  {creator.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" data-testid="text-creator-name">
                    {creator.name}
                  </h1>
                  {creator.trending && (
                    <Badge variant="default" className="text-xs">Hot</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-muted-foreground">{creator.handle}</p>
                  <Badge variant="outline" className="text-xs capitalize">
                    <PlatformIcon className="h-3 w-3 mr-1" />
                    {creator.platform}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed max-w-lg">
                  {creator.description}
                </p>
                {creatorSocials[creator.name] && (
                  <div className="flex items-center gap-1.5 mt-3" data-testid="creator-socials">
                    {creatorSocials[creator.name].map((social) => (
                      <a
                        key={social.platform}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`social-link-${social.platform.toLowerCase()}`}
                        className="flex items-center justify-center h-8 w-8 rounded-md border border-border/50 bg-card/50 hover:bg-primary/10 hover:border-primary/50 transition-colors"
                        title={social.platform}
                      >
                        <social.icon className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Card className="border-border/50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
                  <div>
                    <p className="text-3xl sm:text-4xl font-bold font-mono tracking-tight" data-testid="text-detail-price">
                      ${creator.price.toFixed(2)}
                    </p>
                    <div
                      className={`flex items-center gap-1.5 mt-1 text-sm font-semibold ${
                        isPositive
                          ? "text-emerald-500 dark:text-emerald-400"
                          : "text-red-500 dark:text-red-400"
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {isPositive ? "+" : ""}{creator.change24h.toFixed(2)}% (24h)
                      <span className="text-muted-foreground font-normal ml-2">
                        {isPositive ? "+" : ""}{creator.change7d.toFixed(2)}% (7d)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" data-testid="button-share">
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" data-testid="button-external">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <PriceChart data={priceHistory || []} />
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                icon={DollarSign}
                label="Market Cap"
                value={"$" + formatNumber(creator.marketCap)}
                color="text-primary"
              />
              <StatCard
                icon={Users}
                label="Followers"
                value={formatNumber(creator.followers)}
                subValue={creator.platform}
                color="text-blue-500 dark:text-blue-400"
              />
              <StatCard
                icon={Eye}
                label="Monthly Views"
                value={formatNumber(creator.monthlyViews)}
                color="text-violet-500 dark:text-violet-400"
              />
              <StatCard
                icon={BarChart3}
                label="Total Shares"
                value={formatNumber(creator.totalShares)}
                subValue={`${formatNumber(creator.availableShares)} available`}
                color="text-amber-500 dark:text-amber-400"
              />
            </div>

            <Tabs defaultValue="activity" className="w-full">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="activity" data-testid="tab-activity">Recent Activity</TabsTrigger>
                <TabsTrigger value="about" data-testid="tab-about">About</TabsTrigger>
              </TabsList>
              <TabsContent value="activity" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    {recentInvestments && recentInvestments.length > 0 ? (
                      <div className="space-y-3">
                        {recentInvestments.slice(0, 10).map((inv) => (
                          <div
                            key={inv.id}
                            className="flex items-center justify-between gap-4 py-2 border-b border-border/30 last:border-0"
                            data-testid={`investment-${inv.id}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <TrendingUp className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-medium">{inv.investorName} bought {inv.shares} share{inv.shares > 1 ? "s" : ""}</p>
                                <p className="text-xs text-muted-foreground">
                                  at ${inv.pricePerShare.toFixed(2)} per share
                                </p>
                              </div>
                            </div>
                            <p className="text-sm font-semibold font-mono text-primary">
                              ${inv.totalAmount.toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No investments yet. Be the first to invest!
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="about" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <div className="space-y-4 text-sm">
                      <div>
                        <h4 className="font-semibold mb-1">About {creator.name}</h4>
                        <p className="text-muted-foreground leading-relaxed">{creator.description}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-muted-foreground">Platform</p>
                          <p className="font-medium capitalize">{creator.platform}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Category</p>
                          <p className="font-medium capitalize">{creator.category}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Subscribers</p>
                          <p className="font-medium">{formatNumber(creator.subscribers)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Handle</p>
                          <p className="font-medium">{creator.handle}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-4">
            <Card className="border-border/50">
              <CardContent className="p-5">
                <h3 className="font-semibold mb-4">Invest in {creator.name}</h3>
                <div className="space-y-3 mb-5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">Current Price</span>
                    <span className="font-bold font-mono">${creator.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">24h Change</span>
                    <span
                      className={`font-semibold ${
                        isPositive
                          ? "text-emerald-500 dark:text-emerald-400"
                          : "text-red-500 dark:text-red-400"
                      }`}
                    >
                      {isPositive ? "+" : ""}{creator.change24h.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">Available</span>
                    <span className="font-medium">{formatNumber(creator.availableShares)} shares</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">Network</span>
                    <Badge variant="outline" className="text-xs">Solana</Badge>
                  </div>
                </div>

                {connected && address && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-emerald-500/10 border border-emerald-500/20 mb-2">
                    <Wallet className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 truncate" data-testid="text-wallet-address">
                      {address.slice(0, 4)}...{address.slice(-4)}
                    </span>
                    <span className="text-xs text-emerald-500 ml-auto">Connected</span>
                  </div>
                )}

                <Button
                  className="w-full text-lg py-7 font-bold"
                  size="lg"
                  onClick={() => setInvestOpen(true)}
                  data-testid="button-invest"
                >
                  {connected ? (
                    <TrendingUp className="h-6 w-6 mr-2" />
                  ) : (
                    <Wallet className="h-6 w-6 mr-2" />
                  )}
                  {connected ? "Invest Now" : "Connect Wallet to Invest"}
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-3">
                  {connected
                    ? "Transaction signed via Phantom wallet on Solana"
                    : "Requires Phantom wallet for Solana transactions"}
                </p>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>

      <InvestDialog
        creator={creator}
        open={investOpen}
        onOpenChange={setInvestOpen}
      />
    </div>
  );
}
