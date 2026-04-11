"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle, 
  Loader2,
  ChevronRight,
  BarChart4,
  LayoutDashboard,
  Zap,
  Target,
  Download,
  Filter,
  Eye,
  ArrowUpDown,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ALL_COLUMNS: any = {
    "Symbol": { label: "Symbol" },
    "Verdict": { label: "Verdict" },
    "Actions": { label: "Trade Now" },
    "Score": { label: "Conviction" },
    "Price": { label: "Price ₹" },
    "RSI": { label: "RSI" },
    "News": { label: "News" },
    "Events": { label: "Events" },
    "Sector": { label: "Sector" },
    "Position_Qty": { label: "Qty" },
    "Stop_Loss": { label: "SL Price" },
    "Target_10D": { label: "10D Target" },
    "Analysts": { label: "Analyst Count" },
    "Tgt_High": { label: "High Target" },
    "Tgt_Median": { label: "Median Target" },
    "Tgt_Low": { label: "Low Target" },
    "Tgt_Mean": { label: "Mean Target" },
    "Dispersion_Alert": { label: "Dispersion" },
    "Ret_30D": { label: "30D Backtest" },
    "Ret_60D": { label: "60D Backtest" },
    "Ret_90D": { label: "90D Backtest" },
    "Strategy": { label: "Strategy" },
    "Buy_Zone": { label: "Buy Zone" },
    "Steam_Left": { label: "Steam Left ₹" },
    "Days_To_Target": { label: "Est. Days" },
    "Resilience": { label: "War/News Resilience" },
    "Gap_Integrity": { label: "Gap Integrity" },
    "Velocity": { label: "Momentum Velocity" },
    "Ret_7D": { label: "7D Return" },
    "Technical_Score": { label: "Technical" },
    "Tech_Score": { label: "Tech Score" },
    "Fundamental_Score": { label: "Fundamental" },
    "Fund_Score": { label: "Fund Score" },
    "Sentiment_Score": { label: "Sentiment" },
    "Sent_Score": { label: "Sent Score" },
    "Context_Score": { label: "Context/RS/MTF" },
    "Score_Pre_Regime": { label: "Pre-Regime Score" },
    "Regime": { label: "Market Regime" },
    "Market_Regime": { label: "Market Regime" },
    "Regime_Tag": { label: "Regime Tag" },
    "Regime_Multiplier": { label: "Regime x" },
    "India_VIX": { label: "India VIX" },
    "RS_Rank": { label: "RS Rank %" },
    "RS_3M": { label: "RS 3M" },
    "RS_6M": { label: "RS 6M" },
    "RS_12M": { label: "RS 12M" },
    "RS_Composite": { label: "RS Composite" },
    "Vol_Adj_Mom": { label: "Vol Adj Mom" },
    "EMA200_Extension_Pct": { label: "EMA200 Extension" },
    "Quality_Gate_Failures": { label: "Quality Gates" },
    "Quality_Gate_Pass": { label: "Quality Pass" },
    "Avoid_Flag": { label: "Avoid" }
};

export const LiveScanner = ({ config }: { config: any }) => {
  const [universe, setUniverse] = useState("Nifty 50");
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [sectorPulse, setSectorPulse] = useState<any[]>([]);
  const [universes, setUniverses] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeColumns, setActiveColumns] = useState<string[]>(["Symbol", "Score", "Price", "Technical_Score", "Fundamental_Score", "Sector", "Strategy", "Verdict", "RSI", "Velocity", "Actions"]);
  const [showColPicker, setShowColPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' | null }>({
    key: 'Score',
    direction: 'desc'
  });

  useEffect(() => {
    fetch("/api/universes")
      .then(res => res.json())
      .then(data => setUniverses(data))
      .catch(err => console.error("Error fetching universes", err));
  }, []);

  const fetchSectorPulse = async (uni: string) => {
    try {
      const res = await fetch(`/api/sector-pulse?universe=${encodeURIComponent(uni)}`);
      const data = await res.json();
      setSectorPulse(data);
    } catch (e) {
      console.error("Pulse fetch failed", e);
    }
  };

  const runScan = async () => {
    setScanning(true);
    setError(null);
    try {
      const resp = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          universe,
          portfolio_val: config.portfolio_val,
          risk_pct: config.risk_pct / 100,
          weights: config.weights,
          enable_regime: true,
          liquidity_cr_min: config.liquidity_gate ? 8.0 : 0.0,
          market_cap_cr_min: config.mcap_gate ? 1500.0 : 0.0,
          price_min: 80.0,
          broker: config.broker
        })
      });
      if (!resp.ok) throw new Error("Scan failed");
      const data = await resp.json();
      setResults(data);
      fetchSectorPulse(universe);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setScanning(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortData = (data: any[]) => {
    if (!sortConfig.key || !sortConfig.direction) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (aVal === bVal) return 0;

      const aNum = parseFloat(aVal);
      const bNum = parseFloat(bVal);

      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
      }

      return sortConfig.direction === 'asc' 
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  };

  const exportCSV = () => {
    if (results.length === 0) return;
    const headers = Object.keys(results[0]).join(",");
    const rows = results.map(row => Object.values(row).join(",")).join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Fortress_Scan_${universe.replace(" ", "_")}.csv`;
    a.click();
  };

  const filteredResults = useMemo(() => {
    const rawFiltered = results.filter(r => 
        r.Symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.Sector.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return sortData(rawFiltered);
  }, [results, searchTerm, sortConfig]);

  const momentumPicks = useMemo(() => filteredResults.filter(r => r.Strategy === "Momentum Pick" && r.Score >= 60), [filteredResults]);
  const longTermPicks = useMemo(() => filteredResults.filter(r => r.Strategy === "Long-Term Pick" && r.Score >= 60), [filteredResults]);

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="w-3 h-3 opacity-30" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />;
  };

  return (
    <div className="space-y-8">
      {/* Search & Control Header */}
      <div className="flex flex-col xl:flex-row gap-4 items-end justify-between bg-zinc-900/40 p-6 rounded-[32px] border border-zinc-800/50 backdrop-blur-sm shadow-2xl">
        <div className="flex flex-col md:flex-row gap-6 flex-grow w-full md:w-auto">
            <div className="space-y-2 flex-grow max-w-xs">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Market Universe</label>
                <div className="relative">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
                    <select 
                        value={universe}
                        onChange={(e) => setUniverse(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all appearance-none cursor-pointer"
                    >
                    {universes.length > 0 ? universes.map(u => (
                        <option key={u} value={u}>{u}</option>
                    )) : (
                        <option>Loading...</option>
                    )}
                    </select>
                </div>
            </div>

            <div className="space-y-2 flex-grow max-w-sm">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Symbol Search</label>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
                    <input 
                        type="text"
                        placeholder="Search tickers or sectors..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                    />
                </div>
            </div>
        </div>
        
        <div className="flex items-center gap-4 w-full xl:w-auto">
            <button 
                onClick={() => setShowColPicker(!showColPicker)}
                className="flex items-center gap-2 px-8 py-3.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-zinc-700/50"
            >
                <Eye className="w-4 h-4" />
                Columns
            </button>

            <button 
                onClick={exportCSV}
                className="flex items-center gap-2 px-8 py-3.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-zinc-700/50"
            >
                <Download className="w-4 h-4" />
                Export
            </button>

            <button 
                onClick={runScan}
                disabled={scanning}
                className={`flex-grow xl:flex-grow-0 flex items-center justify-center gap-3 px-10 py-3.5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all ${
                    scanning 
                    ? "bg-blue-600/20 text-blue-400 cursor-not-allowed border border-blue-500/20" 
                    : "bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-500/20 active:scale-95"
                }`}
            >
            {scanning ? (
                <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
                </>
            ) : (
                <>
                <ShieldCheck className="w-5 h-5" />
                Execute Scan
                </>
            )}
            </button>
        </div>
      </div>

      <AnimatePresence>
        {showColPicker && (
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-zinc-900 border border-zinc-800 p-8 rounded-[32px] grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 shadow-2xl"
            >
                {Object.keys(ALL_COLUMNS).map(col => (
                    <button 
                        key={col}
                        onClick={() => {
                            if (activeColumns.includes(col)) setActiveColumns(activeColumns.filter(c => c !== col));
                            else setActiveColumns([...activeColumns, col]);
                        }}
                        className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-tight transition-all border ${
                            activeColumns.includes(col) 
                            ? "bg-blue-600/10 border-blue-500/50 text-blue-400" 
                            : "bg-zinc-950 border-zinc-800 text-zinc-600 hover:text-zinc-400"
                        }`}
                    >
                        {ALL_COLUMNS[col].label}
                    </button>
                ))}
            </motion.div>
        )}
      </AnimatePresence>

      {/* Results Workspace */}
      <div className="space-y-12">
        {/* Sector Intelligence Table */}
        {sectorPulse.length > 0 && !scanning && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex items-center gap-4 ml-4">
                    <Zap className="text-amber-500 w-6 h-6" />
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Sector Intelligence</h3>
                </div>
                <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[40px] overflow-hidden backdrop-blur-md shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[1000px]">
                            <thead>
                                <tr className="bg-zinc-950/40 border-b border-zinc-800/60">
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500">Sector</th>
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500">Thesis</th>
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 text-center">Velocity</th>
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 text-center">Inst. Breadth</th>
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 text-center">On the Rise</th>
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 text-center">On the Fall</th>
                                    <th className="px-8 py-5 text-sm font-black uppercase tracking-widest text-zinc-500 text-right">Avg Score</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/40">
                                {sectorPulse.sort((a,b) => b.Velocity - a.Velocity).map((s, i) => (
                                    <tr key={i} className="hover:bg-zinc-800/80 transition-all group border-b border-zinc-800/20">
                                        <td className="px-8 py-6 text-base font-black text-white uppercase tracking-tight">{s.Sector}</td>
                                        <td className="px-8 py-6">
                                            <div className={`text-sm font-black uppercase tracking-widest ${s.Velocity > 1 ? "text-emerald-400" : s.Velocity < -1 ? "text-rose-400" : "text-zinc-300"}`}>
                                                {s.Thesis}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center font-mono font-bold text-sm text-zinc-400">{parseFloat(s.Velocity || 0).toFixed(2)}%</td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="w-32 h-2.5 bg-zinc-950 rounded-full mx-auto overflow-hidden border border-zinc-800/50">
                                                <div className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]" style={{ width: `${s.Breadth}%` }} />
                                            </div>
                                            <p className="text-[10px] font-black text-zinc-600 uppercase mt-2">{parseFloat(s.Breadth || 0).toFixed(2)}% Breadth</p>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`text-sm font-black uppercase tracking-tight ${s.On_the_Rise ? "text-emerald-500" : "text-zinc-600"}`}>
                                                {s.On_the_Rise || "-"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`text-sm font-black uppercase tracking-tight ${s.On_the_Fall ? "text-rose-500" : "text-zinc-600"}`}>
                                                {s.On_the_Fall || "-"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className={`text-lg font-black ${s.Avg_Score >= 70 ? "text-emerald-500" : "text-zinc-400"}`}>
                                                {parseFloat(s.Avg_Score || 0).toFixed(2)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        )}

        {/* Strategic Picks */}
        {!scanning && results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <div className="flex items-center gap-4 ml-4">
                        <TrendingUp className="text-blue-500 w-6 h-6" />
                        <h3 className="text-xl font-black text-white uppercase tracking-tighter">🚀 Momentum Picks ({momentumPicks.length})</h3>
                    </div>
                    <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] overflow-hidden p-3 shadow-2xl">
                        {momentumPicks.length > 0 ? momentumPicks.slice(0, 5).map((p, i) => (
                            <div key={i} className="flex items-center justify-between p-5 hover:bg-zinc-900/40 rounded-2xl transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-xs shadow-lg uppercase">{p.Symbol.substring(0,2)}</div>
                                    <span className="font-bold text-sm text-white">{p.Symbol}</span>
                                </div>
                                <span className="font-black text-emerald-400 text-lg">{parseFloat(p.Score || 0).toFixed(2)}</span>
                            </div>
                        )) : (
                            <div className="p-12 text-center text-zinc-600 text-sm font-bold uppercase italic tracking-widest">No active momentum signals</div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center gap-4 ml-4">
                        <Target className="text-purple-500 w-6 h-6" />
                        <h3 className="text-xl font-black text-white uppercase tracking-tighter">💎 Long-Term Picks ({longTermPicks.length})</h3>
                    </div>
                    <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] overflow-hidden p-3 shadow-2xl">
                        {longTermPicks.length > 0 ? longTermPicks.slice(0, 5).map((p, i) => (
                            <div key={i} className="flex items-center justify-between p-5 hover:bg-zinc-900/40 rounded-2xl transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black text-xs shadow-lg uppercase">{p.Symbol.substring(0,2)}</div>
                                    <span className="font-bold text-sm text-white">{p.Symbol}</span>
                                </div>
                                <span className="font-black text-purple-400 text-lg">{parseFloat(p.Score || 0).toFixed(2)}</span>
                            </div>
                        )) : (
                            <div className="p-12 text-center text-zinc-600 text-sm font-bold uppercase italic tracking-widest">No active structural signals</div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Dynamic Data Terminal */}
        <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
            {scanning ? (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center p-32 space-y-6"
                >
                    <div className="relative">
                        <div className="w-24 h-24 border-8 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                        <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-500" />
                    </div>
                    <div className="text-center">
                        <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Full Engine Scan In Progress</h3>
                        <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mt-2 italic">Processing {universe} with advanced weights...</p>
                    </div>
                </motion.div>
            ) : error ? (
                <motion.div className="bg-rose-500/10 border border-rose-500/20 p-12 rounded-[40px] text-center border-dashed">
                    <AlertCircle className="w-12 h-12 mx-auto mb-4 text-rose-500" />
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">Scan Engine Failed</h3>
                    <p className="text-sm font-bold text-rose-400/80 mt-2 uppercase tracking-widest italic">{error}</p>
                </motion.div>
            ) : results.length > 0 ? (
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-900/30 border border-zinc-800/50 rounded-[48px] overflow-hidden backdrop-blur-md shadow-[0_32px_128px_-32px_rgba(0,0,0,0.8)]"
                >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap min-w-[1200px]">
                        <thead>
                        <tr className="bg-zinc-950/80 border-b border-zinc-800/60 sticky top-0 z-30">
                            {activeColumns.map(col => (
                                <th 
                                    key={col} 
                                    onClick={() => handleSort(col)}
                                    className={`px-8 py-6 text-sm font-black uppercase tracking-widest text-zinc-500 bg-zinc-950/80 backdrop-blur-xl cursor-pointer hover:bg-zinc-900/80 transition-colors ${col === "Score" || col === "Price" ? "text-right" : ""} ${col === "Symbol" ? "sticky left-0 z-40 border-r border-zinc-800/50 shadow-[8px_0_32px_-10px_rgba(0,0,0,0.7)]" : ""}`}
                                >
                                    <div className={`flex items-center gap-2 ${col === "Score" || col === "Price" ? "justify-end" : ""}`}>
                                        {ALL_COLUMNS[col]?.label || col}
                                        <SortIcon column={col} />
                                    </div>
                                </th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60 bg-black/20">
                        {filteredResults.map((item, idx) => (
                            <tr key={idx} className="hover:bg-zinc-800/80 transition-all group cursor-pointer">
                            {activeColumns.map(col => (
                                <td key={col} className={`px-8 py-6 ${col === "Score" || col === "Price" ? "text-right" : ""} ${col === "Symbol" ? "sticky left-0 z-20 bg-zinc-950 border-r border-zinc-800/50 shadow-[8px_0_32px_-10px_rgba(0,0,0,0.7)] group-hover:bg-zinc-800 transition-colors" : ""}`}>
                                    {col === "Symbol" ? (
                                        <div className="flex items-center gap-6">
                                            <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center font-black text-sm border-zinc-700 shadow-2xl group-hover:bg-blue-600 group-hover:border-blue-500 transition-all uppercase">
                                                {item.Symbol.substring(0,2)}
                                            </div>
                                            <span className="font-black text-white text-base tracking-tight">{item.Symbol}</span>
                                        </div>
                                    ) : col === "Score" ? (
                                        <span className={`text-2xl font-black tracking-tighter ${item.Score >= 80 ? "text-emerald-500 shadow-emerald-500/20" : item.Score >= 60 ? "text-blue-400" : "text-zinc-300"}`}>{parseFloat(item.Score || 0).toFixed(2)}</span>
                                    ) : col === "Price" ? (
                                        <span className="font-mono text-base font-bold text-zinc-200">₹{item.Price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    ) : col.includes("Score") ? (
                                        <div className="flex items-center gap-4">
                                            <div className="w-24 h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/30">
                                                <div className={`h-full shadow-[0_0_10px_rgba(255,255,255,0.1)] ${col.startsWith("Tech") ? "bg-blue-500" : col.startsWith("Fund") ? "bg-emerald-500" : "bg-purple-500"}`} style={{ width: `${item[col]}%` }} />
                                            </div>
                                            <span className="text-sm font-black text-zinc-300 tracking-tight">{parseFloat(item[col] || 0).toFixed(2)}</span>
                                        </div>
                                    ) : col === "Actions" ? (
                                        <div className="flex items-center uppercase" dangerouslySetInnerHTML={{ __html: item[col] }} />
                                    ) : isNaN(parseFloat(item[col])) || col === "Regime" || col === "Sector" || col === "Strategy" || col === "Verdict" ? (
                                        <span className="text-sm font-black text-zinc-300 uppercase tracking-widest opacity-80">{String(item[col] || "-")}</span>
                                    ) : (
                                        <span className="text-sm font-mono font-bold text-zinc-300">{parseFloat(item[col] || 0).toFixed(2)}</span>
                                    )}
                                </td>
                            ))}
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                </motion.div>
            ) : (
                <div className="flex flex-col items-center justify-center p-40 text-zinc-600 bg-zinc-900/10 rounded-[64px] border-4 border-zinc-800/10 border-dashed">
                    <BarChart4 className="w-16 h-16 mb-6 opacity-5" />
                    <p className="font-black tracking-[0.4em] uppercase text-sm text-zinc-700">Awaiting System Initialization</p>
                </div>
            )}
            </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
