import { createContext, useContext, useState, useEffect, useCallback } from "react";

interface PhantomProvider {
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey: { toString(): string } }>;
  disconnect: () => Promise<void>;
  signAndSendTransaction: (transaction: any) => Promise<{ signature: string }>;
  isPhantom: boolean;
  isConnected: boolean;
  publicKey: { toString(): string; toBytes(): Uint8Array } | null;
  on: (event: string, callback: (...args: any[]) => void) => void;
  off: (event: string, callback: (...args: any[]) => void) => void;
}

declare global {
  interface Window {
    phantom?: {
      solana?: PhantomProvider;
    };
  }
}

interface WalletContextValue {
  address: string | null;
  connected: boolean;
  connecting: boolean;
  phantomInstalled: boolean;
  provider: PhantomProvider | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue>({
  address: null,
  connected: false,
  connecting: false,
  phantomInstalled: false,
  provider: null,
  connect: async () => {},
  disconnect: async () => {},
});

export function useWallet() {
  return useContext(WalletContext);
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [provider, setProvider] = useState<PhantomProvider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [phantomInstalled, setPhantomInstalled] = useState(false);

  useEffect(() => {
    const checkPhantom = () => {
      const p = window.phantom?.solana;
      if (p?.isPhantom) {
        setProvider(p);
        setPhantomInstalled(true);

        if (p.isConnected && p.publicKey) {
          setAddress(p.publicKey.toString());
          setConnected(true);
        }

        p.on("connect", () => {
          if (p.publicKey) {
            setAddress(p.publicKey.toString());
            setConnected(true);
          }
        });

        p.on("disconnect", () => {
          setAddress(null);
          setConnected(false);
        });

        p.on("accountChanged", () => {
          if (p.publicKey) {
            setAddress(p.publicKey.toString());
          } else {
            setAddress(null);
            setConnected(false);
          }
        });

        p.connect({ onlyIfTrusted: true }).catch(() => {});
      }
    };

    if (window.phantom?.solana) {
      checkPhantom();
    } else {
      const timer = setTimeout(checkPhantom, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const connect = useCallback(async () => {
    if (!provider) {
      window.open("https://phantom.app/", "_blank");
      return;
    }

    setConnecting(true);
    try {
      const resp = await provider.connect();
      setAddress(resp.publicKey.toString());
      setConnected(true);
    } catch {
    } finally {
      setConnecting(false);
    }
  }, [provider]);

  const disconnect = useCallback(async () => {
    if (provider) {
      await provider.disconnect();
      setAddress(null);
      setConnected(false);
    }
  }, [provider]);

  return (
    <WalletContext.Provider
      value={{ address, connected, connecting, phantomInstalled, provider, connect, disconnect }}
    >
      {children}
    </WalletContext.Provider>
  );
}
