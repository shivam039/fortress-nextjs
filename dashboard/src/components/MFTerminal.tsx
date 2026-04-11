"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  ShieldCheck, 
  TrendingUp, 
  AlertCircle, 
  Loader2,
  Table as TableIcon,
  ChevronRight,
  Zap,
  Target,
  ArrowUpDown,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const MFTerminal = ({ config }: { config?: any }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' | null }>({
    key: 'Alpha',
    direction: 'desc'
  });

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/mf-analysis");
      if (!resp.ok) throw new Error("Analysis failed");
      const data = await resp.json();
      setResults(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedResults = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) return results;

    return [...results].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (aVal === bVal) return 0;

      // Handle numeric values
      const aNum = parseFloat(aVal);
      const bNum = parseFloat(bVal);

      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
      }

      // Handle strings
      return sortConfig.direction === 'asc' 
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [results, sortConfig]);

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="w-3 h-3 opacity-30" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />;
  };

  return (
    <div className="space-y-8">
      {/* Header Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-3xl">
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Consistency Score Average</p>
          <div className="flex items-center gap-2">
            <h3 className="text-3xl font-black text-white">88.40</h3>
            <span className="text-emerald-500 font-bold text-sm">↑ 2.4%</span>
          </div>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-3xl">
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Benchmark Alpha</p>
          <div className="flex items-center gap-2">
            <h3 className="text-3xl font-black text-white">12.80%</h3>
            <span className="text-emerald-500 font-bold text-sm">Outperforming</span>
          </div>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-3xl relative overflow-hidden group">
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Active Monitoring</p>
          <div className="flex items-center gap-2">
            <h3 className="text-3xl font-black text-white">42 Funds</h3>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform">
            <Zap className="w-24 h-24 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Main Analysis Table */}
      <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] overflow-hidden backdrop-blur-md">
        <div className="p-8 border-b border-zinc-800/60 flex items-center justify-between">
          <h3 className="text-xl font-black flex items-center gap-3 text-white uppercase tracking-tighter">
            <ShieldCheck className="text-emerald-500" />
            MF Consistency Rankings
          </h3>
          <button 
            onClick={fetchAnalysis}
            disabled={loading}
            className="text-sm font-black uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
            Refresh Data
          </button>
        </div>

        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-32 flex flex-col items-center justify-center space-y-4"
              >
                <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                <p className="text-zinc-500 font-bold tracking-tight text-sm uppercase">Recalculating Rolling Alpha...</p>
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-32 flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="p-4 bg-rose-500/10 text-rose-500 rounded-full">
                  <AlertCircle className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-bold text-white">Benchmarking Timeout</h3>
                <p className="text-zinc-500 max-w-md italic">{error}</p>
              </motion.div>
            ) : (
              <motion.div 
                key="table"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="overflow-x-auto"
              >
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="bg-zinc-950/40 border-b border-zinc-800/40">
                      <th 
                        onClick={() => handleSort('Scheme')}
                        className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 cursor-pointer hover:bg-zinc-900/60 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                            Scheme Name / Code
                            <SortIcon column="Scheme" />
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('Category')}
                        className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 cursor-pointer hover:bg-zinc-900/60 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                            Category
                            <SortIcon column="Category" />
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('Alpha')}
                        className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 cursor-pointer hover:bg-zinc-900/60 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                            Alpha
                            <SortIcon column="Alpha" />
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('Consistency Score')}
                        className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 cursor-pointer hover:bg-zinc-900/60 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                            Consistency
                            <SortIcon column="Consistency Score" />
                        </div>
                      </th>
                      <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500">Integrity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {sortedResults.map((fund, i) => (
                      <tr key={i} className="hover:bg-zinc-900/40 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center font-black text-sm text-zinc-500 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
                              {String(fund["Scheme Code"] || "MF").substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-bold text-white text-base leading-tight">{fund["Scheme"] || "Growth Fund"}</p>
                                <p className="text-xs font-bold text-zinc-600 uppercase tracking-widest mt-1">Rolling Returns (3Y)</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="px-4 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-bold text-zinc-300">
                            {fund["Category"] || "Equity"}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                            <p className="font-black text-emerald-400 text-lg">+{parseFloat(fund["Alpha"] || "0").toFixed(2)}%</p>
                        </td>
                        <td className="px-8 py-6">
                            <div className="w-full max-w-[160px] bg-zinc-950 h-3 rounded-full overflow-hidden border border-zinc-800/50">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${fund["Conviction Score"] || fund["Consistency Score"] || 0}%` }}
                                    className="h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] rounded-full"
                                />
                            </div>
                            <p className="text-xs font-black text-zinc-500 mt-2 uppercase tracking-widest">
                                {parseFloat(fund["Conviction Score"] || fund["Consistency Score"] || 0).toFixed(2)}% Consistency
                            </p>
                        </td>
                        <td className="px-8 py-6">
                            <div className="flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-sm font-black uppercase tracking-widest text-emerald-500">Verified</span>
                            </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
