import { TrendingUp, DollarSign, BarChart3 } from "lucide-react";

const stats = [
  { label: "Total Market Cap", value: "$12.4M", icon: DollarSign, color: "text-emerald-500 dark:text-emerald-400" },
  { label: "Creators Listed", value: "6", icon: BarChart3, color: "text-violet-500 dark:text-violet-400" },
  { label: "Avg. Return", value: "+18.5%", icon: TrendingUp, color: "text-amber-500 dark:text-amber-400" },
];

export function StatsTicker() {
  return (
    <div className="border-y border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-4 py-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-3 px-3 py-2"
              data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, "-")}`}
            >
              <stat.icon className={`h-5 w-5 ${stat.color} shrink-0`} />
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight truncate">{stat.value}</p>
                <p className="text-xs text-muted-foreground truncate">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
