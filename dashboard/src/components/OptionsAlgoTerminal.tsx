"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  Bot, 
  TrendingUp, 
  Activity, 
  ShieldCheck, 
  AlertTriangle,
  RefreshCcw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  AreaChart,
  Area
} from "recharts";

interface OptionRow {
  Strike: number;
  Type: "CE" | "PE";
  IV: number;
  Delta: number;
  Gamma: number;
  Theta: number;
  Vega: number;
  OI: number;
  Premium: number;
  contractSymbol: string;
}

interface StrategyResult {
  Strategy: string;
  Strike: string | number;
  Premium: number;
  IV: number;
}

const UNDERLYINGS = ["^NSEI", "^NSEBANK", "NIFTYBEES.NS", "BANKBEES.NS"];

export const OptionsAlgoTerminal = ({ config }: { config: any }) => {
  const [underlying, setUnderlying] = useState("^NSEI");
  const [expiries, setExpiries] = useState<string[]>([]);
  const [expiry, setExpiry] = useState("");
  const [chain, setChain] = useState<OptionRow[]>([]);
  const [spot, setSpot] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);

  // Fetch expiries when underlying changes
  useEffect(() => {
    const loadExpiries = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/options/expiries?symbol=${encodeURIComponent(underlying)}`);
        const data = await res.json();
        if (data.expiries && data.expiries.length > 0) {
          setExpiries(data.expiries);
          setExpiry(data.expiries[0]);
        } else {
          setExpiries([]);
          setExpiry("");
          setError("No expiries found for this underlying.");
        }
      } catch (err) {
        setError("Failed to fetch expiries.");
      } finally {
        setLoading(false);
      }
    };
    loadExpiries();
  }, [underlying]);

  // Fetch chain when expiry changes
  useEffect(() => {
    if (!expiry) return;
    const loadChain = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/options/chain?symbol=${encodeURIComponent(underlying)}&expiry=${encodeURIComponent(expiry)}`);
        const data = await res.json();
        if (data.results) {
          setChain(data.results);
          setSpot(data.spot);
        } else {
          setChain([]);
          setError("Failed to load options chain data.");
        }
      } catch (err) {
        setError("Error connecting to engine.");
      } finally {
        setLoading(false);
      }
    };
    loadChain();
  }, [underlying, expiry]);

  const strategies = useMemo(() => {
    if (chain.length === 0 || spot === 0) return [];
    
    // Simple mock logic for strategy scanning (replicating backend logic in frontend for speed)
    const ce = chain.filter(r => r.Type === "CE");
    const pe = chain.filter(r => r.Type === "PE");
    
    if (ce.length === 0 || pe.length === 0) return [];

    const atmStrike = chain.reduce((prev, curr) => 
      Math.abs(curr.Strike - spot) < Math.abs(prev.Strike - spot) ? curr : prev
    ).Strike;

    const ceAtm = ce.find(r => r.Strike === atmStrike) || ce[0];
    const peAtm = pe.find(r => r.Strike === atmStrike) || pe[0];

    const straddlePremium = ceAtm.Premium + peAtm.Premium;
    
    const otmCe = ce.filter(r => r.Strike > spot).sort((a, b) => a.Strike - b.Strike)[1];
    const otmPe = pe.filter(r => r.Strike < spot).sort((a, b) => b.Strike - a.Strike)[1];
    
    const stranglePremium = (otmCe?.Premium || 0) + (otmPe?.Premium || 0);

    return [
      { 
        Strategy: "Short Straddle", 
        Strike: atmStrike, 
        Premium: straddlePremium, 
        IV: (ceAtm.IV + peAtm.IV) / 2 
      },
      { 
        Strategy: "Short Strangle", 
        Strike: `${otmPe?.Strike} / ${otmCe?.Strike}`, 
        Premium: stranglePremium, 
        IV: ((otmCe?.IV || 0) + (otmPe?.IV || 0)) / 2 
      }
    ];
  }, [chain, spot]);

  const payoffData = useMemo(() => {
    if (!spot || !selectedStrategy) return [];
    
    const strat = strategies.find(s => s.Strategy === selectedStrategy);
    if (!strat) return [];

    const data = [];
    const minPrice = spot * 0.9;
    const maxPrice = spot * 1.1;
    const step = (maxPrice - minPrice) / 50;

    for (let price = minPrice; price <= maxPrice; price += step) {
      let pnl = 0;
      if (selectedStrategy === "Short Straddle") {
        pnl = strat.Premium - Math.abs(price - Number(strat.Strike));
      } else {
        const [pStrike, cStrike] = (strat.Strike as string).split(" / ").map(Number);
        pnl = strat.Premium - Math.max(0, price - cStrike) - Math.max(0, pStrike - price);
      }
      data.push({
        price: Math.round(price),
        pnl: Math.round(pnl * 100) / 100
      });
    }
    return data;
  }, [spot, selectedStrategy, strategies]);

  return (
    <div className="space-y-6">
      {/* Top Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-zinc-900/40 border border-zinc-800 p-6 rounded-[32px] backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <div className="p-4 bg-blue-600/10 rounded-2xl border border-blue-500/20">
            <Bot className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">Options Algo Terminal</h2>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Institutional Strategy Engine</span>
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-tighter">Live Feed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600 ml-1">Asset</label>
            <select 
              value={underlying}
              onChange={(e) => setUnderlying(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-bold text-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
            >
              {UNDERLYINGS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600 ml-1">Expiry</label>
            <select 
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              disabled={expiries.length === 0}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-bold text-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none disabled:opacity-50"
            >
              {expiries.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>

          <button 
            onClick={() => {
               setExpiry(expiry); // Trigger reload
            }}
            className="mt-5 p-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-all"
          >
            <RefreshCcw className={`w-5 h-5 text-zinc-400 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Strategy Scanner */}
        <div className="lg:col-span-1 bg-zinc-900/40 border border-zinc-800 rounded-[32px] p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black flex items-center gap-3">
              <ShieldCheck className="text-emerald-500" />
              Strategy Scanner
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">v1.2 Engine</span>
          </div>

          <div className="space-y-3">
            {loading && chain.length === 0 ? (
                Array(3).fill(0).map((_, i) => (
                    <div key={i} className="h-24 bg-zinc-800/20 rounded-2xl animate-pulse border border-zinc-800/40" />
                ))
            ) : error ? (
                <div className="p-8 border-2 border-dashed border-zinc-800/50 rounded-2xl text-center">
                    <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-3 opacity-50" />
                    <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{error}</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-[10px] font-black uppercase transition-all"
                    >
                        Retry Protocol
                    </button>
                </div>
            ) : strategies.map((strat, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={strat.Strategy}
                onClick={() => setSelectedStrategy(strat.Strategy)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedStrategy === strat.Strategy 
                        ? "bg-blue-600/10 border-blue-500/50" 
                        : "bg-zinc-950/40 border-zinc-800/40 hover:border-zinc-700"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-black text-white">{strat.Strategy}</span>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-zinc-800 rounded-full">
                    <span className="text-[9px] font-black text-zinc-400 capitalize">{underlying.split('.')[0]}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-tighter">Strike</p>
                    <p className="text-xs font-black text-zinc-200">{strat.Strike}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-tighter">Premium</p>
                    <p className="text-xs font-black text-emerald-400">₹{strat.Premium.toFixed(1)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-tighter">IV</p>
                    <p className="text-xs font-black text-blue-400">{(strat.IV * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Payoff Chart */}
        <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800 rounded-[32px] p-6 relative overflow-hidden group">
            <div className="absolute inset-0 opacity-5">
                <div className="w-full h-full" style={{ backgroundSize: '20px 20px', backgroundImage: 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)' }} />
            </div>
            
            <div className="relative z-10 h-full flex flex-col">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-black flex items-center gap-3">
                        <TrendingUp className="text-blue-500" />
                        Strategy Payoff Profile
                    </h3>
                    {selectedStrategy && (
                        <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-[10px] font-black text-blue-400 uppercase tracking-widest">
                            {selectedStrategy}
                        </div>
                    )}
                </div>

                <div className="flex-1 min-h-[300px]">
                    {selectedStrategy ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={payoffData}>
                                <defs>
                                    <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                <XAxis 
                                    dataKey="price" 
                                    stroke="#4b5563" 
                                    fontSize={10} 
                                    fontWeight="bold" 
                                    tickFormatter={(v) => `₹${v}`}
                                />
                                <YAxis 
                                    stroke="#4b5563" 
                                    fontSize={10} 
                                    fontWeight="bold" 
                                    tickFormatter={(v) => `₹${v}`}
                                />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#09090b', 
                                        borderColor: '#1f2937', 
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        color: '#fff'
                                    }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <ReferenceLine y={0} stroke="#4b5563" strokeWidth={2} />
                                <ReferenceLine x={spot} stroke="#6b7280" strokeDasharray="5 5" label={{ value: 'SPOT', position: 'top', fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }} />
                                <Area 
                                    type="monotone" 
                                    dataKey="pnl" 
                                    stroke="#3b82f6" 
                                    strokeWidth={3} 
                                    fillOpacity={1} 
                                    fill="url(#colorPnl)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-zinc-600 border border-dashed border-zinc-800 rounded-3xl">
                            <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
                            <p className="text-xs font-black uppercase tracking-widest italic">Select a strategy to visualize payoff</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Options Chain Table */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-[32px] overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <h3 className="text-lg font-black flex items-center gap-3 text-white">
            <Activity className="text-blue-500" />
            Institutional Options Chain
          </h3>
          <div className="flex items-center gap-4">
            <div className="text-right">
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-tighter">Current Spot</p>
                <p className="text-lg font-black text-white">₹{spot.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/50">
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Strike</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Type</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">IV %</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Delta</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">OI</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Premium</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Action</th>
              </tr>
            </thead>
            <tbody>
              {chain.length === 0 ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array(7).fill(0).map((_, j) => (
                      <td key={j} className="px-6 py-4 border-b border-zinc-800/50">
                        <div className="h-4 bg-zinc-800/50 rounded-lg w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : chain.map((row, idx) => {
                const isAtm = Math.abs(row.Strike - spot) < (chain[1]?.Strike - chain[0]?.Strike || 50) / 2;
                return (
                  <tr 
                    key={row.contractSymbol} 
                    className={`hover:bg-zinc-800/30 transition-colors ${isAtm ? "bg-blue-600/5 shadow-[inset_4px_0_0_0_#3b82f6]" : ""}`}
                  >
                    <td className="px-6 py-4 border-b border-zinc-800">
                      <span className="font-black text-xs text-white">₹{row.Strike}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-zinc-800">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${row.Type === 'CE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {row.Type}
                      </span>
                    </td>
                    <td className="px-6 py-4 border-b border-zinc-800">
                      <span className="text-xs font-bold text-zinc-300">{(row.IV * 100).toFixed(1)}%</span>
                    </td>
                    <td className="px-6 py-4 border-b border-zinc-800">
                      <span className="text-xs font-bold text-zinc-300">{row.Delta.toFixed(3)}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-zinc-800">
                      <span className="text-xs font-bold text-zinc-400">{row.OI.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-zinc-800">
                      <span className="text-xs font-black text-emerald-400">₹{row.Premium.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-zinc-800">
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-black uppercase transition-all shadow-lg shadow-blue-500/20">
                            Trade
                            <ExternalLink className="w-3 h-3" />
                        </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
