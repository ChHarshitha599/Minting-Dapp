import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import TokenForm from "../components/TokenForm";
import { motion } from "framer-motion";
import { Coins, CheckCircle, ExternalLink } from "lucide-react";

const TokensPage = () => {
  const { account } = useWallet();
  const [createdAssetId, setCreatedAssetId] = useState<number | null>(null);

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 px-4">
        <div className="text-center space-y-4">
          <p className="text-white text-xl">Please connect your wallet to create tokens.</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 py-8 px-4"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="p-3 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-2xl">
              <Coins size={32} className="text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-300 bg-clip-text text-transparent">Create Token</h1>
          <p className="text-gray-300">Launch an Algorand Standard Asset (ASA) on Testnet.</p>
        </div>

        <TokenForm
          account={account}
          onComplete={(id) => setCreatedAssetId(id)}
        />

        {createdAssetId && (
          <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 border border-green-500/30 rounded-xl p-5">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-400" size={24} />
              <div className="text-green-200">Token created successfully!</div>
            </div>
            <div className="mt-3 text-green-100 font-mono break-all">Asset ID: {createdAssetId}</div>
            <a
              href={`https://testnet.explorer.perawallet.app/asset/${createdAssetId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-3 text-green-300 hover:text-green-200"
            >
              <ExternalLink size={16} /> View on Explorer
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TokensPage;


