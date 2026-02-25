import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CreatorCard } from "@/components/creator-card";
import { Search, SlidersHorizontal, TrendingUp } from "lucide-react";
import type { Creator } from "@shared/schema";

const categories = ["All", "Streaming", "YouTube", "Content", "Gaming", "Entertainment"];
const sortOptions = [
  { label: "Trending", value: "trending" },
  { label: "Price: High", value: "price-desc" },
  { label: "Price: Low", value: "price-asc" },
  { label: "Gainers", value: "gainers" },
];

export default function Explore() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("trending");

  const { data: creators, isLoading } = useQuery<Creator[]>({
    queryKey: ["/api/creators"],
  });

  const filtered = (creators || [])
    .filter((c) => {
      if (search) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .filter((c) => {
      if (category === "All") return true;
      return c.category.toLowerCase() === category.toLowerCase();
    })
    .sort((a, b) => {
      if (a.comingSoon && !b.comingSoon) return 1;
      if (!a.comingSoon && b.comingSoon) return -1;
      switch (sort) {
        case "price-desc":
          return b.price - a.price;
        case "price-asc":
          return a.price - b.price;
        case "gainers":
          return b.change24h - a.change24h;
        case "trending":
        default:
          return (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.change24h - a.change24h;
      }
    });

  return (
    <div className="min-h-screen">
      <div className="border-b border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Explore Creators</h1>
          </div>
          <p className="text-muted-foreground">
            Discover and invest in the next big content creators
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search creators..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              data-testid="input-search-creators"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
            {sortOptions.map((opt) => (
              <Button
                key={opt.value}
                variant={sort === opt.value ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setSort(opt.value)}
                data-testid={`button-sort-${opt.value}`}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {categories.map((cat) => (
            <Badge
              key={cat}
              variant={category === cat ? "default" : "outline"}
              className="cursor-pointer text-xs"
              onClick={() => setCategory(cat)}
              data-testid={`badge-category-${cat.toLowerCase()}`}
            >
              {cat}
            </Badge>
          ))}
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-[220px] rounded-md" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No creators found</h3>
            <p className="text-muted-foreground text-sm">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Showing {filtered.length} of {creators?.length || 0} creators
        </div>
      </div>
    </div>
  );
}
