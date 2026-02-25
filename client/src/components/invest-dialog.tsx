import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/components/wallet-provider";
import { Loader2, TrendingUp, Wallet, ExternalLink } from "lucide-react";
import type { Creator } from "@shared/schema";

const PLATFORM_TREASURY = "CRtrRiseP1atf0rmTr3asuryWa11etAddr3ssXYZ1";

const SOL_PRICE_USD = 175;

interface InvestDialogProps {
  creator: Creator;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvestDialog({ creator, open, onOpenChange }: InvestDialogProps) {
  const [shares, setShares] = useState(1);
  const [txSignature, setTxSignature] = useState<string | null>(null);
  const { toast } = useToast();
  const { connected, connecting, connect, provider, address, phantomInstalled } = useWallet();
  const totalCostUsd = shares * creator.price;
  const totalCostSol = totalCostUsd / SOL_PRICE_USD;
  const networkFeeSol = 0.000005;

  const investMutation = useMutation({
    mutationFn: async () => {
      if (!provider || !provider.publicKey) {
        throw new Error("Wallet not connected");
      }

      const { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } = await import("@solana/web3.js");

      const connection = new Connection("https://api.mainnet-beta.solana.com", "confirmed");

      const lamports = Math.round(totalCostSol * LAMPORTS_PER_SOL);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: new PublicKey(provider.publicKey.toString()),
          toPubkey: new PublicKey(PLATFORM_TREASURY),
          lamports,
        })
      );

      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = new PublicKey(provider.publicKey.toString());

      const { signature } = await provider.signAndSendTransaction(transaction);
      setTxSignature(signature);

      const res = await apiRequest("POST", "/api/investments", {
        creatorId: creator.id,
        shares,
        pricePerShare: creator.price,
        totalAmount: totalCostUsd,
        investorName: address ? `${address.slice(0, 4)}...${address.slice(-4)}` : "Wallet User",
        txSignature: signature,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/creators"] });
      queryClient.invalidateQueries({ queryKey: ["/api/creators", creator.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/investments"] });
      toast({
        title: "Investment Successful!",
        description: `You purchased ${shares} share${shares > 1 ? "s" : ""} of ${creator.name} for ${totalCostSol.toFixed(4)} SOL`,
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Transaction Failed",
        description: err.message || "The transaction was rejected or failed. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClose = (open: boolean) => {
    if (!open) {
      setTxSignature(null);
      setShares(1);
      investMutation.reset();
    }
    onOpenChange(open);
  };

  if (txSignature && investMutation.isSuccess) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center text-center py-6 space-y-4">
            <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="h-8 w-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold">Investment Confirmed!</h3>
            <p className="text-sm text-muted-foreground">
              You invested {totalCostSol.toFixed(4)} SOL in {creator.name}
            </p>
            <div className="w-full rounded-md bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground mb-1">Transaction Signature</p>
              <p className="text-xs font-mono break-all" data-testid="text-tx-signature">
                {txSignature}
              </p>
            </div>
            <a
              href={`https://solscan.io/tx/${txSignature}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              data-testid="link-view-explorer"
            >
              View on Solscan
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Button className="w-full mt-2" onClick={() => handleClose(false)} data-testid="button-done">
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invest in {creator.name}</DialogTitle>
          <DialogDescription>
            Purchase shares using SOL from your Phantom wallet.
          </DialogDescription>
        </DialogHeader>

        {!connected ? (
          <div className="flex flex-col items-center text-center py-8 space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Connect Your Wallet</h3>
              <p className="text-sm text-muted-foreground">
                {phantomInstalled
                  ? "Connect your Phantom wallet to invest with SOL"
                  : "Install Phantom wallet to get started"}
              </p>
            </div>
            <Button
              className="w-full text-lg py-6 font-bold"
              onClick={connect}
              disabled={connecting}
              data-testid="button-connect-wallet-dialog"
            >
              {connecting ? (
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              ) : (
                <Wallet className="h-5 w-5 mr-2" />
              )}
              {phantomInstalled
                ? connecting ? "Connecting..." : "Connect Phantom Wallet"
                : "Install Phantom Wallet"}
            </Button>
            {!phantomInstalled && (
              <p className="text-xs text-muted-foreground">
                You'll be redirected to phantom.app to install the extension
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 py-3">
              <Avatar className="h-12 w-12 border-2 border-border/50">
                <AvatarImage src={creator.imageUrl} alt={creator.name} />
                <AvatarFallback>{creator.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold">{creator.name}</h4>
                <p className="text-sm text-muted-foreground">{creator.handle}</p>
              </div>
              <div className="text-right">
                <p className="font-bold font-mono">${creator.price.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">per share</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-emerald-500/10 border border-emerald-500/20">
              <Wallet className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 truncate" data-testid="text-connected-address">
                {address}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="shares">Number of Shares</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShares(Math.max(1, shares - 1))}
                    disabled={shares <= 1}
                    data-testid="button-decrease-shares"
                  >
                    -
                  </Button>
                  <Input
                    id="shares"
                    type="number"
                    min={1}
                    max={creator.availableShares}
                    value={shares}
                    onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 1))}
                    className="text-center font-mono"
                    data-testid="input-shares"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShares(Math.min(creator.availableShares, shares + 1))}
                    data-testid="button-increase-shares"
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                {[1, 5, 10, 25, 50].map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    size="sm"
                    onClick={() => setShares(amount)}
                    data-testid={`button-quick-${amount}`}
                  >
                    {amount}
                  </Button>
                ))}
              </div>

              <div className="rounded-md bg-muted/50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Price per share</span>
                  <span className="font-mono">${creator.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Shares</span>
                  <span className="font-mono">{shares}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">USD Total</span>
                  <span className="font-mono">${totalCostUsd.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Network fee</span>
                  <span className="font-mono">{networkFeeSol} SOL</span>
                </div>
                <div className="border-t border-border/50 pt-2 flex items-center justify-between gap-2">
                  <span className="font-semibold">Total (SOL)</span>
                  <span className="font-bold font-mono text-lg" data-testid="text-total-sol">
                    {(totalCostSol + networkFeeSol).toFixed(4)} SOL
                  </span>
                </div>
                <div className="flex items-center justify-end">
                  <span className="text-xs text-muted-foreground">
                    ≈ ${totalCostUsd.toFixed(2)} USD (1 SOL = ${SOL_PRICE_USD})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" className="text-xs">
                  Solana Mainnet
                </Badge>
                <span>Transaction signed via Phantom wallet</span>
              </div>

              <Button
                className="w-full text-lg py-6 font-bold"
                onClick={() => investMutation.mutate()}
                disabled={investMutation.isPending}
                data-testid="button-confirm-invest"
              >
                {investMutation.isPending ? (
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                ) : (
                  <TrendingUp className="h-5 w-5 mr-2" />
                )}
                {investMutation.isPending
                  ? "Confirm in Wallet..."
                  : `Invest ${(totalCostSol + networkFeeSol).toFixed(4)} SOL`}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
