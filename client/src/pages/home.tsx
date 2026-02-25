import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CreatorCard } from "@/components/creator-card";
import { StatsTicker } from "@/components/stats-ticker";
import { TrendingUp, ArrowRight, Shield, Zap, BarChart3, Sparkles } from "lucide-react";
import { SiX, SiGithub } from "react-icons/si";
import type { Creator } from "@shared/schema";

function HeroSection() {
  return (
    <section className="relative py-16 sm:py-24 lg:py-32">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <Badge variant="outline" className="mb-6 text-sm px-4 py-1.5">
          <Sparkles className="h-3.5 w-3.5 mr-1.5" />
          Powered by Solana
        </Badge>

        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-tight">
          Invest in the Next
          <br />
          <span className="bg-gradient-to-r from-primary via-emerald-400 to-accent bg-clip-text text-transparent">
            Generation of Creators
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Buy shares in your favorite content creators. Earn returns as they grow.
          Fast, transparent, and powered by Solana blockchain.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
          <Link href="/explore">
            <Button size="lg" data-testid="button-start-investing">
              <TrendingUp className="h-5 w-5 mr-2" />
              Start Investing
            </Button>
          </Link>
          <Link href="/explore">
            <Button variant="outline" size="lg" data-testid="button-explore-creators">
              Explore Creators
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: BarChart3,
      title: "Creator Stocks",
      description: "Buy and trade shares in creators just like the stock market. Prices reflect real growth.",
      color: "text-primary",
    },
    {
      icon: Zap,
      title: "Solana Powered",
      description: "Lightning-fast transactions with fees under $0.01. Settle trades in seconds, not days.",
      color: "text-amber-500 dark:text-amber-400",
    },
    {
      icon: Shield,
      title: "Transparent & Secure",
      description: "All transactions recorded on-chain. Full transparency with smart contract security.",
      color: "text-blue-500 dark:text-blue-400",
    },
  ];

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How It Works</h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Invest in creators in 3 simple steps
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-md border border-border/50 bg-card/50 p-6 text-center"
              data-testid={`feature-${feature.title.toLowerCase().replace(/\s/g, "-")}`}
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-muted">
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedCreators() {
  const { data: creators, isLoading } = useQuery<Creator[]>({
    queryKey: ["/api/creators"],
  });

  const featured = creators?.filter((c) => c.featured && !c.comingSoon) || [];

  return (
    <section className="py-16 sm:py-20 border-t border-border/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Featured Creators</h2>
            <p className="mt-2 text-muted-foreground">Top creators ready for investment</p>
          </div>
          <Link href="/explore">
            <Button variant="outline" size="sm" data-testid="button-view-all">
              View All
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[220px] rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.slice(0, 6).map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <StatsTicker />
      <FeaturedCreators />
      <FeaturesSection />

      <section className="py-16 sm:py-20 border-t border-border/50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to Invest in the Future?
          </h2>
          <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
            Join thousands of investors backing the next generation of content creators on Solana.
          </p>
          <Link href="/explore">
            <Button size="lg" className="mt-8" data-testid="button-cta-invest">
              <TrendingUp className="h-5 w-5 mr-2" />
              Start Investing Today
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img
                src="/images/logo.png"
                alt="CreatorRise"
                className="h-7 w-7 rounded-md object-cover mix-blend-lighten"
              />
              <span className="font-bold text-sm">
                Creator<span className="text-primary">Rise</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/CreatorRIse/CreatorRise"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-creatorrise-github"
                className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <SiGithub className="h-6 w-6" />
                <span>GitHub</span>
              </a>
              <a
                href="https://x.com/CreatorRise_"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-creatorrise-x"
                className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <SiX className="h-6 w-6" />
                <span>@CreatorRise_</span>
              </a>
            </div>
            <p className="text-xs text-muted-foreground">
              CreatorRise is a concept platform. Not financial advice. Powered by Solana.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
