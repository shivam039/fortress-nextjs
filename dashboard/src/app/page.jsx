"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { LandingDashboard } from "@/components/dashboard/LandingDashboard";
import { LiveScanner } from "@/components/scanner/LiveScanner";
import { MFTerminal } from "@/components/mf-lab/MFTerminal";
import { CommoditiesTerminal } from "@/components/commodities/CommoditiesTerminal";
import { OptionsAlgoTerminal } from "@/components/options/OptionsAlgoTerminal";

const DEFAULT_CONFIG = {
  portfolio_val: 1000000,
  risk_pct: 1.0,
  weights: { technical: 50, fundamental: 25, sentiment: 15, context: 10 },
  liquidity_gate: true,
  mcap_gate: true,
  broker: "Zerodha",
};

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    className="p-8 ml-64 min-h-screen bg-black"
  >
    {children}
  </motion.div>
);

const PageTitle = ({ title, subtitle }) => (
  <div className="mb-8">
    <h2 className="text-4xl font-black text-white mb-2">{title}</h2>
    <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">{subtitle}</p>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [scannerConfig, setScannerConfig] = useState(DEFAULT_CONFIG);

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <LandingDashboard />;
      case "scanner":
        return (
          <PageWrapper>
            <PageTitle title="Institutional Scanner" subtitle="Fortress Core x FastAPI 2.0 Engine" />
            <LiveScanner config={scannerConfig} />
          </PageWrapper>
        );
      case "mflab":
        return (
          <PageWrapper>
            <PageTitle title="Mutual Fund Lab" subtitle="Benchmarking Engine x Rolling Consistency" />
            <MFTerminal config={scannerConfig} />
          </PageWrapper>
        );
      case "commodities":
        return (
          <PageWrapper>
            <PageTitle title="Commodities Terminal" subtitle="Global-Local Price Parity x Arbitrage Edge" />
            <CommoditiesTerminal config={scannerConfig} />
          </PageWrapper>
        );
      case "algos":
        return (
          <PageWrapper>
            <OptionsAlgoTerminal config={scannerConfig} />
          </PageWrapper>
        );
      default:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-8 ml-64 min-h-screen bg-black flex flex-col items-center justify-center text-zinc-500"
          >
            <div className="w-16 h-16 border-4 border-zinc-800 border-t-blue-500 rounded-full animate-spin mb-4" />
            <p className="font-bold tracking-widest uppercase">Initializing Protocol {activeTab.toUpperCase()}...</p>
          </motion.div>
        );
    }
  };

  return (
    <main className="min-h-screen bg-black">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        config={scannerConfig}
        setConfig={setScannerConfig}
      />
      <Header />
      <AnimatePresence mode="wait">{renderContent()}</AnimatePresence>
    </main>
  );
}
