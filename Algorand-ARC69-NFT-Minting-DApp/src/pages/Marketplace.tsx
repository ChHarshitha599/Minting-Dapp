import { useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { buyNftListing, isOptedInToAsset, optInToAsset } from "../utils/algorand";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

type Listing = {
  id: string;
  assetId: number;
  sellerAddr: string;
  priceInAlgos: number;
  escrowAddress: string;
  programBase64: string;
};

const MarketplacePage = () => {
  const { account } = useWallet();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [buyingId, setBuyingId] = useState<string | null>(null);

  const base64ToBytes = (b64: string) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  };

  const LISTINGS_API = "http://localhost:4000";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${LISTINGS_API}/listings`);
        if (!res.ok) {
          throw new Error(`Listings server returned ${res.status}. Is the backend running?`);
        }
        const data = await res.json();
        setListings(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
        toast.error(
          e instanceof Error ? e.message : "Failed to load listings. Is the backend running on port 4000?"
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 py-8 px-4"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-white">NFT Marketplace</h1>
        {!account && (
          <p className="text-red-300">
            Connect your wallet to buy NFTs.
          </p>
        )}

        {loading ? (
          <p className="text-gray-300">Loading listings...</p>
        ) : listings.length === 0 ? (
          <p className="text-gray-300">No listings yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {listings.map((l) => (
              <div
                key={l.id}
                className="p-4 rounded-xl bg-white/10 border border-white/20 text-white space-y-2"
              >
                <div className="text-sm text-gray-300">
                  Asset ID: <span className="font-mono">{l.assetId}</span>
                </div>
                <div className="text-sm text-gray-300">
                  Seller:{" "}
                  <span className="font-mono">
                    {l.sellerAddr.slice(0, 6)}...{l.sellerAddr.slice(-4)}
                  </span>
                </div>
                <div className="text-lg font-semibold">
                  Price: {l.priceInAlgos} ALGO
                </div>
                <a
                  href={`https://testnet.explorer.perawallet.app/asset/${l.assetId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-300 text-sm"
                >
                  <ExternalLink size={14} /> View on Explorer
                </a>
                {account && account.toLowerCase() === l.sellerAddr.toLowerCase() ? (
                  <p className="mt-2 text-sm text-gray-400 italic">
                    This is your listing
                  </p>
                ) : (
                  <button
                    disabled={!account || buyingId === l.id}
                    onClick={async () => {
                      if (!account) {
                        toast.error("Connect wallet first");
                        return;
                      }
                      try {
                        setBuyingId(l.id);

                        // Ensure buyer opted-in to receive the ASA
                        const optedIn = await isOptedInToAsset(account, l.assetId);
                        if (!optedIn) {
                          toast("Opting-in to asset...");
                          await optInToAsset(account, l.assetId);
                        }

                        const programBytes = base64ToBytes(l.programBase64);
                        const txid = await buyNftListing({
                          buyerAddr: account,
                          sellerAddr: l.sellerAddr,
                          assetId: l.assetId,
                          priceInAlgos: l.priceInAlgos,
                          programBytes,
                        });
                        // Remove listing from backend so it disappears from marketplace
                        try {
                          await fetch(
                            `${LISTINGS_API}/listings/${encodeURIComponent(l.id)}`,
                            { method: "DELETE" }
                          );
                        } catch (_) {}
                        setListings((prev) => prev.filter((x) => x.id !== l.id));
                        toast.success(`Purchased! TxID: ${txid}`);
                      } catch (e: any) {
                        console.error(e);
                        toast.error(e?.message || "Failed to buy NFT");
                      } finally {
                        setBuyingId(null);
                      }
                    }}
                    className="mt-2 px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 font-semibold disabled:opacity-50"
                  >
                    {buyingId === l.id ? "Buying..." : "Buy"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MarketplacePage;