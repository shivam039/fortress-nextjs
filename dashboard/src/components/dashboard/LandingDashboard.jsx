"use client";

import React from "react";
import { LayoutDashboard, TrendingUp, Activity, AlertTriangle, CreditCard, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

const StatCard = ({ icon: Icon, label, value, trend, color }) => (
  <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl hover:border-zinc-700 transition-all">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-2xl bg-${color}-500/10 text-${color}-400`}>
        <Icon className="w-6 h-6" />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-sm font-bold ${trend > 0 ? "text-emerald-400" : "text-rose-400"}`}>
          {trend > 0 ? "↑" : "↓"}{Math.abs(trend)}%
        </div>
      )}
    </div>
    <div className="space-y-1">
      <p className="text-zinc-500 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-white">{value}</h3>
    </div>
  </div>
);

const highScoredPicks = [
  { ticker: "RELIANCE", name: "RELIANCE.NS", score: 88, type: "Momentum" },
  { ticker: "TCS", name: "TCS.NS", score: 85, type: "Quality" },
  { ticker: "HDFCBANK", name: "HDFCBANK.NS", score: 82, type: "Recovery" },
  { ticker: "ZOMATO", name: "ZOMATO.NS", score: 81, type: "Alpha" },
];

export const LandingDashboard = () => (
  <div className="space-y-8 p-8 ml-64 min-h-screen bg-black text-white">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <StatCard icon={TrendingUp} label="Total Assets Under Analysis" value="₹12.4 Cr" trend={12.5} color="blue" />
      <StatCard icon={Activity} label="Active Scans Today" value="1,482" trend={5.2} color="emerald" />
      <StatCard icon={AlertTriangle} label="High Conviction Setups" value="24" trend={-2.1} color="amber" />
      <StatCard icon={CreditCard} label="Available Capital Weight" value="84%" trend={3.4} color="purple" />
    </motion.div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800/60 rounded-[32px] p-10 overflow-hidden relative group">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-black flex items-center gap-3">
            <LayoutDashboard className="text-blue-500" />
            Market Pulse
          </h3>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Nifty 50 Index</span>
            <div className="w-12 h-6 bg-emerald-500/20 rounded-full flex items-center px-1">
              <motion.div
                animate={{ x: [0, 24, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              />
            </div>
          </div>
        </div>

        <div className="h-72 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-[32px] text-zinc-600 font-bold bg-zinc-950/20 group-hover:border-zinc-700 transition-all relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-gradient-to-t from-blue-500/20 to-transparent" />
            <div className="w-full h-full border-b border-zinc-800" style={{ backgroundSize: "40px 40px", backgroundImage: "linear-gradient(to right, #1f1f1f 1px, transparent 1px), linear-gradient(to bottom, #1f1f1f 1px, transparent 1px)" }} />
          </div>
          <TrendingUp className="w-12 h-12 mb-4 opacity-10 group-hover:opacity-20 transition-opacity" />
          <p className="text-sm uppercase tracking-[0.2em] font-black group-hover:text-zinc-500 transition-colors">Institutional Index Stream Active</p>
        </div>
      </div>

      <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-[32px] p-8 backdrop-blur-sm">
        <h3 className="text-lg font-black mb-8 flex items-center gap-3 text-white">
          <ShieldCheck className="text-emerald-500" />
          High Scored Picks
        </h3>

        <div className="space-y-3">
          {highScoredPicks.map((item, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-zinc-950/40 rounded-2xl border border-zinc-800/40 hover:border-emerald-500/30 transition-all cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center font-black text-[10px] group-hover:bg-blue-600 group-hover:text-white transition-all">
                  {item.ticker}
                </div>
                <div>
                  <p className="font-bold text-xs text-white">{item.name}</p>
                  <p className="text-zinc-600 text-[10px] font-black uppercase tracking-tighter">{item.type} Signal</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-emerald-400 font-black text-xs">{item.score}</p>
                <div className="w-8 h-1 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${item.score}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
