"use client";

import React, { useState, useEffect } from "react";
import { 
  Globe, 
  TrendingUp, 
  AlertCircle, 
  Loader2,
  Table as TableIcon,
  RefreshCcw,
  Zap,
  ArrowRightLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const CommoditiesTerminal = ({ config }: { config?: any }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchCommodities = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/commodities");
      if (!resp.ok) throw new Error("Commodities fetch failed");
      const data = await resp.json();
      setResults(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommodities();
  }, []);

  return (
    <div className="space-y-8">
      {/* Parity Overview */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 p-8 rounded-[32px] backdrop-blur-xl">
        <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600/20 text-blue-500 rounded-2xl flex items-center justify-center">
                    <Globe className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Global-Local Price Parity</h3>
                    <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mt-1">Arbitrage Yield Analysis</p>
                </div>
            </div>
            <button 
                onClick={fetchCommodities}
                disabled={loading}
                className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-zinc-400 hover:text-white transition-all disabled:opacity-50"
            >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <RefreshCcw className="w-6 h-6" />}
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
                Array(4).fill(0).map((_, i) => (
                    <div key={i} className="bg-zinc-950/50 h-36 rounded-3xl animate-pulse border border-zinc-900" />
                ))
            ) : results.map((item, i) => (
                <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-zinc-950/50 border border-zinc-800/50 p-6 rounded-3xl hover:border-blue-500/30 transition-all group"
                >
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-black uppercase tracking-widest text-zinc-600">Asset</span>
                        <Zap className={`w-5 h-5 ${parseFloat(item['Spread %'] || "0") > 1.0 ? "text-emerald-500 animate-pulse" : "text-zinc-800"}`} />
                    </div>
                    <h4 className="text-3xl font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight">{item.Commodity || "Asset"}</h4>
                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Yield</p>
                        <p className={`text-xl font-black tracking-tighter ${parseFloat(item['Spread %'] || "0") > 1.0 ? "text-emerald-400" : "text-zinc-400"}`}>
                            {parseFloat(item['Spread %'] || "0.0").toFixed(2)}%
                        </p>
                    </div>
                </motion.div>
            ))}
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="bg-zinc-900/20 border border-zinc-800/20 rounded-[40px] p-8">
        <h3 className="text-xl font-black text-zinc-400 mb-8 flex items-center gap-4 uppercase tracking-tighter">
            <ArrowRightLeft className="w-6 h-6 text-blue-500" />
            Exchange Parity Details
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {results.map((item, i) => (
                <div key={i} className="bg-zinc-900/40 border border-zinc-800/60 p-8 rounded-[32px] hover:border-zinc-500/20 transition-all shadow-2xl">
                    <div className="flex items-center justify-between mb-10">
                        <div className="space-y-2">
                            <p className="text-3xl font-black text-white uppercase tracking-tight">{item.Commodity || "Commodity"}</p>
                            <p className="text-xs font-black text-blue-500 uppercase tracking-widest px-3 py-1 bg-blue-500/10 rounded-full inline-block border border-blue-500/20">Institutional Feed Active</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Spread</p>
                            <p className="text-2xl font-black text-emerald-400 tracking-tighter">{parseFloat(item['Spread %'] || "0.0").toFixed(2)}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-8">
                        <div className="space-y-2">
                            <p className="text-xs font-black uppercase tracking-widest text-zinc-600">Global Price</p>
                            <p className="text-2xl font-black text-white tracking-tighter">${parseFloat(item['Price (₹)'] || "0.0").toFixed(2)}</p>
                        </div>
                        <div className="space-y-2 relative">
                            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-[1px] h-12 bg-zinc-800" />
                            <p className="text-xs font-black uppercase tracking-widest text-zinc-600">USD/INR</p>
                            <p className="text-2xl font-black text-white tracking-tighter">₹{parseFloat(item.USDINR || "84.0").toFixed(2)}</p>
                        </div>
                        <div className="space-y-2 relative">
                            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-[1px] h-12 bg-zinc-800" />
                            <p className="text-xs font-black uppercase tracking-widest font-bold text-emerald-500 underline decoration-dotted underline-offset-8">Local NSE</p>
                            <p className="text-2xl font-black text-emerald-500 tracking-tighter">₹{parseFloat(item['Price (₹)'] || "0.0").toFixed(2)}</p>
                        </div>
                    </div>

                    <div className="mt-10 pt-10 border-t border-zinc-800/40 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${parseFloat(item['Spread %'] || "0") > 0.5 ? "bg-emerald-500/10 text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.1)]" : "bg-zinc-800 text-zinc-600"}`}>
                                <TrendingUp className="w-5 h-5" />
                            </div>
                            <p className="text-sm font-bold text-zinc-400">
                                Action: <span className="text-zinc-200 uppercase font-black tracking-widest ml-1">{item.Decision || "Hold"}</span>
                            </p>
                        </div>
                        <button className="text-sm font-black uppercase tracking-widest text-blue-500 hover:tracking-[0.2em] transition-all flex items-center gap-2 group">
                            Trade Edge
                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
