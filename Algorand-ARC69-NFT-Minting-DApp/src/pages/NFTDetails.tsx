import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ExternalLink,
  Copy,
  Share2,
  AlertTriangle,
  Eye,
  Info,
  Check,
  X,
  Hash,
  Tag,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { useWallet } from "../context/WalletContext";
import {
  createNftListingEscrow,
  getAccountAssetBalance,
  initializeNftListingEscrow,
  transferAsset,
} from "../utils/algorand";

const NFTDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  const [copied, setCopied] = useState(false);

  const { account } = useWallet();
  const [salePrice, setSalePrice] = useState<string>("");
  const [listingLoading, setListingLoading] = useState(false);
  const [holdsAsset, setHoldsAsset] = useState<boolean | null>(null);

  // Owner = current holder (must hold the NFT to list it). Creator alone is not enough after a sale.
  const isOwner = !!(account && asset && holdsAsset === true);

  useEffect(() => {
    const fetchAsset = async () => {
      setLoading(true);
      try {
        const assetInfoRes = await fetch(
          `https://testnet-api.algonode.cloud/v2/assets/${id}`
        );
        const assetInfoData = await assetInfoRes.json();
        let url = assetInfoData?.params?.url;
        const unitName = assetInfoData?.params?.["unit-name"] || "";
        const title = assetInfoData?.params?.name || "";
        let metadata: any = null;
        if (url) {
          if (/^.+:$/i.test(url)) url = url.slice(0, -1);
          try {
            if (url.startsWith("ipfs://")) {
              const ipfsHash = url.replace("ipfs://", "");
              const metadataRes = await fetch(
                `https://ipfs.io/ipfs/${ipfsHash}`
              );
              const contentType = metadataRes.headers.get("content-type");
              if (contentType && contentType.includes("application/json")) {
                metadata = await metadataRes.json();
              } else {
                metadata = { image: `https://ipfs.io/ipfs/${ipfsHash}` };
              }
            } else if (
              url.startsWith("https://") ||
              url.startsWith("http://")
            ) {
              const metadataRes = await fetch(url);
              const contentType = metadataRes.headers.get("content-type");
              if (contentType && contentType.includes("application/json")) {
                metadata = await metadataRes.json();
              } else {
                metadata = { image: url };
              }
            } else {
              metadata = { image: url };
            }
          } catch {
            metadata = { image: url };
          }
        }
        setAsset({ ...assetInfoData, unitName, title, metadata });
      } catch (err) {
        setAsset(null);
        toast.error("Failed to load NFT details");
      }
      setLoading(false);
    };
    fetchAsset();
  }, [id]);

  // Resolve whether connected account actually holds this NFT (current holder)
  useEffect(() => {
    if (!account || !asset?.index) {
      setHoldsAsset(null);
      return;
    }
    let cancelled = false;
    getAccountAssetBalance(account, Number(asset.index)).then((balance) => {
      if (!cancelled) setHoldsAsset(balance >= 1);
    });
    return () => { cancelled = true; };
  }, [account, asset?.index]);

  const handleCopyAddress = async () => {
    if (asset?.index) {
      try {
        await navigator.clipboard.writeText(asset.index.toString());
        setCopied(true);
        toast.success("Asset ID copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        toast.error("Failed to copy to clipboard");
      }
    }
  };

  const handleShare = async () => {
    if (asset?.index) {
      const shareData = {
        title: asset.params.name || asset.title || "Algorand NFT",
        text: `Check out this NFT: ${
          asset.params.name || asset.title || "Unnamed NFT"
        }`,
        url: window.location.href,
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else {
          await navigator.clipboard.writeText(window.location.href);
          toast.success("Link copied to clipboard!");
        }
      } catch (error) {
        console.error("Error sharing:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#232526]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-white text-xl font-light">
            Loading NFT Details...
          </p>
        </motion.div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#232526]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <p className="text-lg text-gray-300 bg-black/30 backdrop-blur-sm px-6 py-4 rounded-xl shadow-lg">
            NFT not found.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/mynfts")}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200"
          >
            Back to My NFTs
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#232526] py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/mynfts")}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white hover:bg-white/20 transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to My NFTs
            </motion.button>

            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCopyAddress}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white hover:bg-white/20 transition-all duration-200"
              >
                {copied ? <Info className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy ID"}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white hover:bg-white/20 transition-all duration-200"
              >
                <Share2 className="w-4 h-4" />
                Share
              </motion.button>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Image Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <div className="relative group">
                {asset.metadata?.image ? (
                  <div className="relative overflow-hidden rounded-2xl bg-black/20 backdrop-blur-sm border border-white/10">
                    <img
                      src={
                        asset.metadata.image.startsWith("ipfs://")
                          ? `https://ipfs.io/ipfs/${asset.metadata.image.replace(
                              "ipfs://",
                              ""
                            )}`
                          : asset.metadata.image
                      }
                      alt={asset.metadata.name || asset.title || "NFT"}
                      className={`w-full h-auto max-h-[500px] object-contain transition-all duration-300 ${
                        imageLoading ? "opacity-0" : "opacity-100"
                      }`}
                      onLoad={() => setImageLoading(false)}
                      onError={() => {
                        setImageError(true);
                        setImageLoading(false);
                      }}
                    />

                    {imageLoading && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full"
                        />
                      </div>
                    )}

                    {!imageError && !imageLoading && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        onClick={() => setShowFullImage(true)}
                        className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm rounded-lg text-white opacity-0 group-hover:opacity-100 transition-all duration-200"
                      >
                        <Eye className="w-5 h-5" />
                      </motion.button>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-64 bg-gradient-to-br from-gray-800/50 via-gray-700/50 to-gray-900/50 rounded-2xl flex items-center justify-center border border-white/10 backdrop-blur-sm">
                    <div className="text-center">
                      <ImageIcon className="w-12 h-12 text-gray-500 mx-auto mb-2" />
                      <span className="text-sm text-gray-400">
                        No Image Available
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Details Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-400" />
                NFT Details
              </h2>

              <div className="space-y-4">
                {/* Name */}
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <label className="text-sm font-medium text-blue-400 flex items-center gap-2 mb-2">
                    <Tag className="w-4 h-4" />
                    Name
                  </label>
                  <p className="text-white font-medium text-lg">
                    {asset.title || asset.metadata?.name || "Unnamed NFT"}
                  </p>
                </div>

                {/* Unit Name */}
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <label className="text-sm font-medium text-blue-400 flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4" />
                    Unit Name
                  </label>
                  <p className="text-white">{asset.unitName || "N/A"}</p>
                </div>

                {/* Asset ID */}
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <label className="text-sm font-medium text-blue-400 flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4" />
                    Asset ID
                  </label>
                  <div className="flex items-center justify-between">
                    <p className="text-white font-mono">{asset.index}</p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCopyAddress}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors duration-200"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </motion.button>
                  </div>
                </div>

                {/* Description */}
                {asset.metadata?.description && (
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <label className="text-sm font-medium text-blue-400 flex items-center gap-2 mb-2">
                      <Info className="w-4 h-4" />
                      Description
                    </label>
                    <p className="text-gray-300 leading-relaxed">
                      {asset.metadata.description}
                    </p>
                  </div>
                )}

                {/* Metadata */}
                {asset.metadata && Object.keys(asset.metadata).length > 0 && (
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <label className="text-sm font-medium text-blue-400 flex items-center gap-2 mb-2">
                      <Info className="w-4 h-4" />
                      Additional Properties
                    </label>
                    <div className="space-y-2">
                      {Object.entries(asset.metadata)
                        .filter(
                          ([key]) =>
                            !["name", "description", "image"].includes(key)
                        )
                        .map(([key, value]) => (
                          <div
                            key={key}
                            className="flex justify-between items-center"
                          >
                            <span className="text-gray-400 capitalize">
                              {key}:
                            </span>
                            <span className="text-white text-sm">
                              {typeof value === "string"
                                ? value
                                : JSON.stringify(value)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Put on Sale - only if connected & creator */}
                {isOwner && (
                  <div className="mt-6 p-4 bg-white/5 rounded-lg border border-green-500/40">
                    <h3 className="text-lg font-semibold text-green-300 mb-2">
                      Put this NFT on Sale
                    </h3>
                    <p className="text-sm text-gray-300 mb-3">
                      Set a fixed price in ALGOs. This will move your NFT into
                      an escrow account so buyers can purchase it atomically.
                    </p>
                    <div className="flex gap-3 items-center">
                      <input
                        type="number"
                        min="0"
                        step="0.000001"
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
                        placeholder="Price in ALGOs"
                        className="flex-1 px-3 py-2 rounded bg-black/40 border border-white/20 text-white"
                      />
                      <button
                        disabled={listingLoading || !salePrice}
                        onClick={async () => {
                          try {
                            if (!account) return;
                            setListingLoading(true);

                            const price = Number(salePrice);
                            if (!price || price <= 0) {
                              toast.error("Enter a valid price.");
                              setListingLoading(false);
                              return;
                            }

                            const assetId = Number(asset.index);
                            // 1) compile escrow logic
                            const escrow = await createNftListingEscrow({
                              assetId,
                              sellerAddr: account,
                              priceInAlgos: price,
                            });

                            // 2) fund escrow + opt-in so it can receive the NFT
                            await initializeNftListingEscrow({
                              sellerAddr: account,
                              assetId,
                              programBytes: escrow.programBytes,
                            });

                            // 3) move NFT to escrow
                            await transferAsset(
                              account,
                              escrow.escrowAddress,
                              assetId,
                              1
                            );

                            // 4) store listing in backend
                            const programBase64 = btoa(
                              String.fromCharCode(
                                ...Array.from(escrow.programBytes)
                              )
                            );

                            await fetch("http://localhost:4000/listings", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                assetId,
                                sellerAddr: account,
                                priceInAlgos: price,
                                escrowAddress: escrow.escrowAddress,
                                programBase64,
                              }),
                            });

                            toast.success("Listing created successfully!");
                          } catch (err: any) {
                            console.error(err);
                            // network error from algod often bubbles up as this string
                            if (String(err?.message || "").includes("empty txgroup")) {
                              toast.error(
                                "Signing was cancelled or transaction group empty"
                              );
                            } else {
                              toast.error(
                                err?.message || "Failed to create listing"
                              );
                            }
                          } finally {
                            setListingLoading(false);
                          }
                        }}
                        className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white font-semibold disabled:opacity-50"
                      >
                        {listingLoading ? "Listing..." : "List for Sale"}
                      </button>
                    </div>
                  </div>
                )}

                {/* External Link */}
                {asset.params?.url && (
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href={
                      asset.params.url.startsWith("ipfs://")
                        ? `https://ipfs.io/ipfs/${asset.params.url.replace(
                            "ipfs://",
                            ""
                          )}`
                        : asset.params.url
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full p-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-all duration-200"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View on IPFS
                  </motion.a>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Full Screen Image Modal */}
      <AnimatePresence>
        {showFullImage && asset.metadata?.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFullImage(false)}
            className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl max-h-[90vh] bg-black/20 rounded-2xl overflow-hidden border border-white/20"
            >
              <img
                src={
                  asset.metadata.image.startsWith("ipfs://")
                    ? `https://ipfs.io/ipfs/${asset.metadata.image.replace(
                        "ipfs://",
                        ""
                      )}`
                    : asset.metadata.image
                }
                alt={asset.metadata.name || asset.title || "NFT"}
                className="max-w-full max-h-full object-contain"
              />
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowFullImage(false)}
                className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm rounded-lg text-white hover:bg-black/70 transition-all duration-200"
              >
                <X className="w-6 h-6" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default NFTDetails;