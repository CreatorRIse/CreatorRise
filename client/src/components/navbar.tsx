import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useWallet } from "@/components/wallet-provider";
import { TrendingUp, BarChart3, Home, Sun, Moon, Wallet, LogOut } from "lucide-react";
import { SiX, SiGithub } from "react-icons/si";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function WalletButton() {
  const { address, connected, connecting, phantomInstalled, connect, disconnect } = useWallet();

  if (connected && address) {
    const short = `${address.slice(0, 4)}...${address.slice(-4)}`;
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" data-testid="button-wallet-connected" className="font-mono">
            <Wallet className="h-4 w-4 mr-1.5 text-emerald-500" />
            <span className="hidden sm:inline">{short}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem className="font-mono text-xs" disabled>
            {address.slice(0, 12)}...{address.slice(-8)}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={disconnect} data-testid="button-disconnect-wallet">
            <LogOut className="h-4 w-4 mr-2" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      size="sm"
      onClick={connect}
      disabled={connecting}
      data-testid="button-connect-wallet"
    >
      <Wallet className="h-4 w-4 mr-1.5" />
      <span className="hidden sm:inline">
        {connecting ? "Connecting..." : phantomInstalled ? "Connect Wallet" : "Get Phantom"}
      </span>
    </Button>
  );
}

export function Navbar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/explore", label: "Explore", icon: BarChart3 },
    { href: "/trending", label: "Trending", icon: TrendingUp },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer" data-testid="link-home-logo">
              <img
                src="/images/logo.png"
                alt="CreatorRise"
                className="h-9 w-9 rounded-md object-cover mix-blend-lighten"
              />
              <span className="text-lg font-bold tracking-tight">
                Creator<span className="text-primary">Rise</span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1" data-testid="nav-main">
            {navLinks.map((link) => {
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    data-testid={`nav-link-${link.label.toLowerCase()}`}
                  >
                    <link.icon className="h-4 w-4 mr-1.5" />
                    {link.label}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/CreatorRIse/CreatorRise"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="nav-link-github"
              className="hidden sm:flex items-center justify-center h-10 w-10 rounded-md hover:bg-accent transition-colors"
              title="View on GitHub"
            >
              <SiGithub className="h-6 w-6" />
            </a>
            <a
              href="https://x.com/CreatorRise_"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="nav-link-x"
              className="hidden sm:flex items-center justify-center h-10 w-10 rounded-md hover:bg-accent transition-colors"
              title="Follow @CreatorRise_ on X"
            >
              <SiX className="h-6 w-6" />
            </a>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <WalletButton />
          </div>
        </div>
      </div>

      <div className="md:hidden border-t border-border/50 px-2 py-1.5 flex justify-around">
        {navLinks.map((link) => {
          const isActive = location === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                data-testid={`nav-mobile-${link.label.toLowerCase()}`}
              >
                <link.icon className="h-4 w-4 mr-1" />
                {link.label}
              </Button>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
