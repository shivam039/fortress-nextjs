"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, Bell } from "lucide-react";

export const Header = () => {
  const [status, setStatus] = useState("connecting");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <header className="h-16 border-b border-zinc-800 bg-black/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-40 ml-64">
      <div className="flex items-center gap-4">
        <span className="text-zinc-400 font-medium">Dashboard</span>
        <span className="text-zinc-600">/</span>
        <span className="text-zinc-200 font-semibold">Institutional Terminal</span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-full">
          <div className={`w-2 h-2 rounded-full ${status === "healthy" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
          <span className={`${status === "healthy" ? "text-emerald-500" : "text-rose-500"} text-xs font-bold uppercase tracking-wider`}>
            {status === "healthy" ? "Engine Live" : status === "connecting" ? "Connecting..." : "Engine Offline"}
          </span>
        </div>

        <div className="h-8 w-[1px] bg-zinc-800" />

        <button className="relative text-zinc-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full" />
        </button>

        <div className="flex items-center gap-3 bg-blue-600/10 hover:bg-blue-600/20 cursor-pointer px-4 py-2 rounded-xl border border-blue-500/20 transition-all group">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Security Clearance</span>
            <span className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">LVL 4: ADMIN</span>
          </div>
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-blue-500/20">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
};
