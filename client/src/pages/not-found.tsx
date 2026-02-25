import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, TrendingUp } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center px-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mx-auto mb-6">
          <TrendingUp className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">404</h1>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          This page doesn't exist. Head back to discover and invest in creators.
        </p>
        <Link href="/">
          <Button data-testid="button-go-home">
            <Home className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
