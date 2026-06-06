import { useState, useEffect } from "react";
import { Sun, Moon, Zap, Activity } from "lucide-react";

interface HeaderProps {
  dark: boolean;
  onToggleTheme: () => void;
  currency: "inr" | "usd";
  onChangeCurrency: (currency: "inr" | "usd") => void;
}

export default function Header({ dark, onToggleTheme, currency, onChangeCurrency }: HeaderProps) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b backdrop-blur-xl bg-white/75 dark:bg-gray-900/75 border-gray-200/80 dark:border-gray-800/80 text-gray-900 dark:text-white transition-all duration-300">
      {/* Top micro-line glow */}
      <div className="h-0.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo Section */}
        <div className="flex items-center space-x-3 group cursor-pointer">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/20 text-white font-extrabold text-lg tracking-wider transition-all duration-300 group-hover:scale-105 group-hover:shadow-indigo-500/35">
            CT
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
            </span>
          </div>
          <h1 className="flex items-center space-x-1.5">
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-gray-900 via-gray-850 to-gray-700 dark:from-white dark:via-gray-100 dark:to-gray-350 bg-clip-text text-transparent">
              CryptoTrack
            </span>
            <span className="font-light text-xl text-indigo-600 dark:text-indigo-400">
              Pro
            </span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/40 shadow-sm ml-1">
              <Zap className="w-2.5 h-2.5 mr-0.5 text-indigo-500 fill-current animate-pulse" />
              LIVE
            </span>
          </h1>
        </div>

        {/* Info & Action Controls */}
        <div className="flex items-center space-x-4 sm:space-x-5">
          {/* Live Clock & Server Pulse */}
          <div className="hidden md:flex items-center space-x-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/40 px-3.5 py-2 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all duration-200 hover:border-gray-250 dark:hover:border-gray-700">
            <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span className="font-mono tracking-wider">{time || "00:00:00"}</span>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest pl-1 border-l border-gray-255 dark:border-gray-750">
              IST
            </span>
          </div>

          {/* Currency Switcher */}
          <div className="flex p-0.5 bg-gray-100/80 dark:bg-gray-800/60 border border-gray-200/60 dark:border-gray-750 rounded-xl shadow-inner">
            <button
              onClick={() => onChangeCurrency("inr")}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all duration-200 select-none ${
                currency === "inr"
                  ? "bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm border border-gray-200/40 dark:border-gray-650"
                  : "text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            >
              ₹ INR
            </button>
            <button
              onClick={() => onChangeCurrency("usd")}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all duration-200 select-none ${
                currency === "usd"
                  ? "bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm border border-gray-200/40 dark:border-gray-650"
                  : "text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            >
              $ USD
            </button>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200/65 dark:border-gray-750 bg-white hover:bg-gray-50 dark:bg-gray-800/30 dark:hover:bg-gray-800/70 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition-all duration-200 shadow-sm hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label="Toggle Theme"
          >
            {dark ? (
              <Sun className="w-4.5 h-4.5 text-amber-400 animate-spin-slow" />
            ) : (
              <Moon className="w-4.5 h-4.5 text-indigo-600" />
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
