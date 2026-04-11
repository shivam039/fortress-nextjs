"use client";

import React from "react";
import { Search, ShieldCheck, Globe, Bot, History, Settings } from "lucide-react";
import { motion } from "framer-motion";

const menuItems = [
  { id: "scanner", label: "Live Scanner", icon: Search },
  { id: "mflab", label: "MF Consistency Lab", icon: ShieldCheck },
  { id: "commodities", label: "Commodities Terminal", icon: Globe },
  { id: "algos", label: "Options Algos", icon: Bot },
  { id: "history", label: "Scan History", icon: History },
];

export const Sidebar = ({ activeTab, setActiveTab, config, setConfig }) => {
  return (
    <div className="w-64 bg-[#0a0a0a] border-r border-zinc-800 h-screen flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-black bg-gradient-to-r from-blue-400 via-white to-zinc-500 bg-clip-text text-transparent tracking-tighter uppercase">
            Fortress Terminal
          </h1>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? "bg-blue-600/10 text-blue-400 border border-blue-500/20"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {activeTab !== "dashboard" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-8 space-y-6 border-t border-zinc-800 pt-8"
          >
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-3 block">Portfolio & Risk</label>
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                    <span>Portfolio (₹)</span>
                    <span className="text-blue-400">{(config.portfolio_val / 10000000).toFixed(1)} Cr</span>
                  </div>
                  <input
                    type="range" min="100000" max="100000000" step="500000"
                    value={config.portfolio_val}
                    onChange={(e) => setConfig({ ...config, portfolio_val: Number(e.target.value) })}
                    className="w-full accent-blue-600 bg-zinc-800 rounded-lg h-1 appearance-none cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                    <span>Risk (%)</span>
                    <span className="text-blue-400">{config.risk_pct}%</span>
                  </div>
                  <input
                    type="range" min="0.1" max="5.0" step="0.1"
                    value={config.risk_pct}
                    onChange={(e) => setConfig({ ...config, risk_pct: Number(e.target.value) })}
                    className="w-full accent-blue-600 bg-zinc-800 rounded-lg h-1 appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-3 block">Engine Weights</label>
              <div className="space-y-3">
                {Object.keys(config.weights).map((w) => (
                  <div key={w} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-zinc-500">
                      <span className="capitalize">{w}</span>
                      <span className="text-zinc-300">{config.weights[w]}%</span>
                    </div>
                    <input
                      type="range" min="0" max="100"
                      value={config.weights[w]}
                      onChange={(e) => setConfig({
                        ...config,
                        weights: { ...config.weights, [w]: Number(e.target.value) }
                      })}
                      className="w-full accent-zinc-500 bg-zinc-800 rounded-lg h-1 appearance-none cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-3 block">Quality Gates</label>
              <div className="space-y-2">
                <div
                  onClick={() => setConfig({ ...config, liquidity_gate: !config.liquidity_gate })}
                  className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-all ${config.liquidity_gate ? "bg-blue-600/10 border-blue-500/30" : "bg-zinc-900/50 border-zinc-800/50 opacity-50"}`}
                >
                  <span className="text-[10px] font-bold text-zinc-400">Liquidity (₹8Cr)</span>
                  <div className={`w-6 h-3 rounded-full flex items-center px-0.5 transition-colors ${config.liquidity_gate ? "bg-blue-600" : "bg-zinc-700"}`}>
                    <div className={`w-2 h-2 bg-white rounded-full transition-all ${config.liquidity_gate ? "ml-auto" : "ml-0"}`} />
                  </div>
                </div>
                <div
                  onClick={() => setConfig({ ...config, mcap_gate: !config.mcap_gate })}
                  className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-all ${config.mcap_gate ? "bg-blue-600/10 border-blue-500/30" : "bg-zinc-900/50 border-zinc-800/50 opacity-50"}`}
                >
                  <span className="text-[10px] font-bold text-zinc-400">MCap ({">"}₹1500Cr)</span>
                  <div className={`w-6 h-3 rounded-full flex items-center px-0.5 transition-colors ${config.mcap_gate ? "bg-blue-600" : "bg-zinc-700"}`}>
                    <div className={`w-2 h-2 bg-white rounded-full transition-all ${config.mcap_gate ? "ml-auto" : "ml-0"}`} />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-3 block">Broker Selection</label>
              <select
                value={config.broker}
                onChange={(e) => setConfig({ ...config, broker: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-xs font-bold text-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
              >
                <option value="Zerodha">Zerodha</option>
                <option value="Dhan">Dhan</option>
              </select>
            </div>
          </motion.div>
        )}
      </div>

      <div className="mt-auto p-6 border-t border-zinc-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-zinc-300 transition-all">
          <Settings className="w-5 h-5" />
          <span className="font-medium">Settings</span>
        </button>
      </div>
    </div>
  );
};
