import React, { useState } from "react";
import toast from "react-hot-toast";
import ProgressBar from "./ProgressBar";
import { createAsset } from "../utils/algorand";

type TokenFormProps = {
  account: string;
  onComplete: (assetId: number) => void;
};

const TokenForm: React.FC<TokenFormProps> = ({ account, onComplete }) => {
  const [form, setForm] = useState({
    unitName: "",
    assetName: "",
    total: 1000000,
    decimals: 6,
    url: "",
    defaultFrozen: false,
    manager: "",
    reserve: "",
    freeze: "",
    clawback: "",
  });

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    let next: any = value;
    if (type === "number") next = Number(value);
    if (type === "checkbox") next = checked;
    setForm((prev) => ({ ...prev, [name]: next }));
  };

  const handleSubmit = async () => {
    if (!form.unitName || !form.assetName) {
      toast.error("Please provide unit and asset names.");
      return;
    }

    setLoading(true);
    setProgress(0);
    const timer = setInterval(() => {
      setProgress((p) => (p < 90 ? p + 5 : p));
    }, 250);

    try {
      const sanitized = {
        ...form,
        manager: form.manager || undefined,
        reserve: form.reserve || undefined,
        freeze: form.freeze || undefined,
        clawback: form.clawback || undefined,
      } as Record<string, any>;
      const assetId = await createAsset(sanitized, account);
      clearInterval(timer);
      setProgress(100);
      toast.success(`Token created: ${assetId}`);
      setTimeout(() => {
        onComplete(assetId);
        setLoading(false);
        setProgress(0);
      }, 500);
    } catch (err: any) {
      clearInterval(timer);
      setLoading(false);
      setProgress(0);
      toast.error(err?.message || "Failed to create token");
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 space-y-6 border border-white/20">
      <h2 className="text-2xl font-bold text-blue-300 mb-2 text-center tracking-tight">Create ASA Token</h2>
      <p className="text-sm text-blue-100/80 text-center mb-4">Configure Algorand Standard Asset parameters.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Unit Name</label>
          <input
            name="unitName"
            value={form.unitName}
            onChange={handleChange}
            placeholder="e.g. USDC"
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Asset Name</label>
          <input
            name="assetName"
            value={form.assetName}
            onChange={handleChange}
            placeholder="e.g. USD Coin"
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Total Supply</label>
          <input
            type="number"
            name="total"
            value={form.total}
            onChange={handleChange}
            min={1}
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Decimals</label>
          <input
            type="number"
            name="decimals"
            value={form.decimals}
            onChange={handleChange}
            min={0}
            max={19}
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="text-sm text-blue-200 font-semibold">Asset URL (optional)</label>
          <input
            name="url"
            value={form.url}
            onChange={handleChange}
            placeholder="https://..."
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <input
            id="defaultFrozen"
            type="checkbox"
            name="defaultFrozen"
            checked={form.defaultFrozen}
            onChange={handleChange}
            className="h-4 w-4"
          />
          <label htmlFor="defaultFrozen" className="text-sm text-blue-200 font-semibold">Default Frozen</label>
        </div>

        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Manager (optional)</label>
          <input
            name="manager"
            value={form.manager}
            onChange={handleChange}
            placeholder="ACCOUNT"
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Reserve (optional)</label>
          <input
            name="reserve"
            value={form.reserve}
            onChange={handleChange}
            placeholder="ACCOUNT"
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Freeze (optional)</label>
          <input
            name="freeze"
            value={form.freeze}
            onChange={handleChange}
            placeholder="ACCOUNT"
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-blue-200 font-semibold">Clawback (optional)</label>
          <input
            name="clawback"
            value={form.clawback}
            onChange={handleChange}
            placeholder="ACCOUNT"
            className="bg-black/40 text-white placeholder-gray-400 border border-blue-400/30 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold shadow-lg hover:from-blue-600 hover:to-blue-800 transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
      >
        {loading ? "Creating..." : "Create Token"}
      </button>

      {loading && (
        <div className="mt-6">
          <ProgressBar progress={progress} color="green" />
          <p className="text-xs text-green-300 mt-2 text-center animate-pulse">Submitting transaction...</p>
        </div>
      )}
    </div>
  );
};

export default TokenForm;


