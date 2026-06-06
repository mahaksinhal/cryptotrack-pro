import type { Coin } from "../types";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MiniTickerProps {
  coins: Coin[];
  currency: "inr" | "usd";
}

export default function MiniTicker({ coins, currency }: MiniTickerProps) {
  // Format currency helper
  const formatCurrency = (val: number) => {
    const locale = currency === "inr" ? "en-IN" : "en-US";
    if (val >= 1) {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency.toUpperCase(),
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      }).format(val);
    }
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(val);
  };

  if (coins.length === 0) return null;

  // Duplicate the coins list to ensure seamless endless marquee loop
  const marqueeCoins = [...coins, ...coins, ...coins];

  return (
    <div className="w-full bg-gray-100/60 dark:bg-gray-800/30 border-b border-gray-200/50 dark:border-gray-800/50 py-2.5 overflow-hidden relative select-none transition-colors duration-200">
      
      {/* Edge gradient fade masks */}
      <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-gray-50 dark:from-gray-900 to-transparent z-10 pointer-events-none"></div>
      <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-gray-50 dark:from-gray-900 to-transparent z-10 pointer-events-none"></div>

      <div className="flex w-max animate-marquee space-x-8 items-center">
        {marqueeCoins.map((coin, index) => {
          const isUp = coin.price_change_percentage_24h >= 0;
          return (
            <div
              key={`${coin.id}_marquee_${index}`}
              className="flex items-center space-x-2 bg-white/70 dark:bg-gray-800/40 border border-gray-150 dark:border-gray-850 px-3 py-1 rounded-xl shadow-sm hover:border-indigo-500/20 hover:bg-white dark:hover:bg-gray-850 transition-all duration-200 cursor-pointer"
            >
              <img src={coin.image} alt={coin.symbol} className="w-4 h-4 object-contain" />
              <span className="text-[10px] font-extrabold uppercase text-gray-500 dark:text-gray-400">
                {coin.symbol}
              </span>
              <span className="text-xs font-black text-gray-900 dark:text-white font-mono">
                {formatCurrency(coin.current_price)}
              </span>
              
              <span className={`inline-flex items-center text-[9px] font-extrabold px-1 py-0.2 rounded ${
                isUp 
                  ? "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20" 
                  : "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/20"
              }`}>
                {isUp ? <TrendingUp className="w-2 h-2 mr-0.5" /> : <TrendingDown className="w-2 h-2 mr-0.5" />}
                {isUp ? "+" : ""}
                {coin.price_change_percentage_24h.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
      
      {/* Inline styles for custom marquee animation */}
      <style>{`
        @keyframes marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-33.333%, 0, 0); }
        }
        .animate-marquee {
          animation: marquee 25s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
