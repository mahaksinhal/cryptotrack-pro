import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { Coin, HoldingEntry } from "../types";
import { Wallet, ArrowUpRight, ArrowDownRight, RefreshCw, Layers, DollarSign } from "lucide-react";

interface PortfolioPanelProps {
  holdings: HoldingEntry[];
  coins: Coin[];
  onOpenTrade: (coin: Coin) => void;
  currency: "inr" | "usd";
  cash: number;
}

export default function PortfolioPanel({ holdings, coins, onOpenTrade, currency, cash }: PortfolioPanelProps) {
  // Conversions
  const cashActive = currency === "inr" ? cash * 83.5 : cash;
  const initialCapitalActive = currency === "inr" ? 10000 * 83.5 : 10000;

  // Map holdings to current live rates
  const holdingsWithLive = holdings.map((holding) => {
    const liveCoin = coins.find((c) => c.id === holding.coinId);
    const buyPriceInActiveCurrency = currency === "inr" ? holding.buyPrice * 83.5 : holding.buyPrice;
    const currentPrice = liveCoin?.current_price ?? buyPriceInActiveCurrency;
    const image = liveCoin?.image ?? "";
    const name = liveCoin?.name ?? holding.coinName;
    const currentVal = holding.amount * currentPrice;
    const costBasis = holding.amount * buyPriceInActiveCurrency;
    const pnl = currentVal - costBasis;
    const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

    return {
      ...holding,
      name,
      image,
      currentPrice,
      currentVal,
      costBasis,
      pnl,
      pnlPercent,
      liveCoin,
    };
  });

  // Calculate totals
  const totalAssetsValue = holdingsWithLive.reduce((acc, h) => acc + h.currentVal, 0);
  const netWorth = totalAssetsValue + cashActive;
  
  const totalPnl = netWorth - initialCapitalActive;
  const totalPnlPercent = (totalPnl / initialCapitalActive) * 100;

  // Format currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(val);
  };

  // Bar Chart Data (Top holdings by Value)
  const barChartData = holdingsWithLive
    .map((h) => ({
      name: h.symbol.toUpperCase(),
      value: parseFloat(h.currentVal.toFixed(2)),
    }))
    .sort((a, b) => b.value - a.value);

  // Indigo-centric palette for allocation bar charts
  const colors = ["#6366f1", "#4f46e5", "#4338ca", "#3730a3", "#312e81"];

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 hover:border-gray-200 dark:hover:border-gray-700 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col transition-all duration-300">
      
      {/* Portfolio Header Cards */}
      <div className="mb-6 relative overflow-hidden rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100/50 dark:from-gray-900/40 dark:to-gray-900/20 p-5 border border-gray-100 dark:border-gray-800">
        <span className="text-[10px] sm:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest block">
          Simulated Net Worth
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight mt-1 font-mono">
          {formatCurrency(netWorth)}
        </h2>
        
        <div className="mt-2 flex items-center space-x-2">
          {totalPnl >= 0 ? (
            <span className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 px-2.5 py-1 rounded-xl">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              {formatCurrency(totalPnl)} (+{totalPnlPercent.toFixed(2)}%)
            </span>
          ) : (
            <span className="flex items-center text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/35 px-2.5 py-1 rounded-xl">
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              {formatCurrency(totalPnl)} ({totalPnlPercent.toFixed(2)}%)
            </span>
          )}
          <span className="text-[10px] text-gray-400 dark:text-gray-550 font-bold uppercase tracking-wider">
            All-Time Return
          </span>
        </div>
      </div>

      {/* Available Cash & Crypto Value Mini cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-gray-50/50 dark:bg-gray-900/20 border border-gray-150 dark:border-gray-800/80 p-3 rounded-xl">
          <span className="flex items-center text-[9px] sm:text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            <DollarSign className="w-3 h-3 mr-1 text-gray-400" />
            Available Cash
          </span>
          <span className="block font-bold text-sm sm:text-base text-gray-800 dark:text-gray-250 mt-1 font-mono">
            {formatCurrency(cashActive)}
          </span>
        </div>
        <div className="bg-gray-50/50 dark:bg-gray-900/20 border border-gray-150 dark:border-gray-800/80 p-3 rounded-xl">
          <span className="flex items-center text-[9px] sm:text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            <Layers className="w-3 h-3 mr-1 text-gray-400" />
            Crypto Assets
          </span>
          <span className="block font-bold text-sm sm:text-base text-gray-800 dark:text-gray-250 mt-1 font-mono">
            {formatCurrency(totalAssetsValue)}
          </span>
        </div>
      </div>

      {/* Empty Holdings State OR Charts/Asset breakdown list */}
      {holdings.length === 0 ? (
        <div className="border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-center shadow-inner py-8 transition-all duration-300">
          <div className="inline-flex p-3 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 mb-3 border border-indigo-100/50 dark:border-indigo-900/20">
            <Wallet className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-gray-950 dark:text-white">
            No active crypto holdings
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed max-w-[210px] mx-auto">
            Use your available cash to buy crypto assets! Go to the <strong>Market</strong> tab and trade.
          </p>
        </div>
      ) : (
        <>
          {/* Recharts Bar Chart */}
          <div className="h-44 w-full mb-6 bg-gray-50/40 dark:bg-gray-900/10 border border-gray-150 dark:border-gray-800/80 rounded-2xl p-4">
            <span className="block text-[10px] font-extrabold text-gray-400 dark:text-gray-550 uppercase tracking-widest mb-2">
              Allocation Breakdown ({currency.toUpperCase()})
            </span>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#9ca3af", fontSize: 9, fontWeight: "500" }} />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(v) => {
                    if (currency === "inr") {
                      if (v >= 10000000) return `₹${v / 10000000}Cr`;
                      if (v >= 100000) return `₹${v / 100000}L`;
                      if (v >= 1000) return `₹${v / 1000}k`;
                      return `₹${v}`;
                    }
                    if (v >= 1000) return `$${v / 1000}k`;
                    return `$${v}`;
                  }}
                  tick={{ fill: "#9ca3af", fontSize: 8 }} 
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="backdrop-blur-md bg-gray-950/90 border border-gray-800 text-white p-2.5 rounded-lg text-[10px] font-semibold shadow-lg">
                          <p className="text-gray-400">{payload[0].name}</p>
                          <p className="font-mono text-indigo-400 font-bold">{formatCurrency(payload[0].value as number)}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {barChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Asset Breakdown List */}
          <div className="space-y-3">
            <span className="block text-[10px] font-extrabold text-gray-400 dark:text-gray-550 uppercase tracking-widest">
              Holdings Details
            </span>
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {holdingsWithLive.map((holding) => {
                const weight = netWorth > 0 ? (holding.currentVal / netWorth) * 100 : 0;
                
                return (
                  <div
                    key={holding.coinId}
                    className="flex flex-col p-3 rounded-xl border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/15 hover:bg-gray-100 dark:hover:bg-gray-900/30 transition-all duration-200 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {holding.image ? (
                          <img src={holding.image} alt={holding.symbol} className="w-8 h-8 rounded-full object-contain" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center font-bold text-xs text-indigo-600 dark:text-indigo-400 uppercase">
                            {holding.symbol}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {holding.name}
                            </span>
                            <span className="text-[10px] uppercase font-bold text-gray-450 tracking-wider">
                              {holding.symbol}
                            </span>
                          </div>
                          <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                            {holding.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} @ {formatCurrency(holding.currentPrice)}
                          </span>
                        </div>
                      </div>

                      {/* P&L & Quick Actions */}
                      <div className="flex items-center space-x-2.5">
                        <div className="text-right">
                          <span className="block font-bold text-gray-900 dark:text-white text-sm font-mono leading-tight">
                            {formatCurrency(holding.currentVal)}
                          </span>
                          <span className={`text-[10px] font-extrabold ${holding.pnl >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                            {holding.pnl >= 0 ? "+" : ""}
                            {holding.pnlPercent.toFixed(2)}%
                          </span>
                        </div>
                        {holding.liveCoin && (
                          <button
                            onClick={() => onOpenTrade(holding.liveCoin!)}
                            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/45 text-gray-400 hover:text-indigo-500 transition-all duration-150 cursor-pointer"
                            title={`Trade ${holding.symbol.toUpperCase()}`}
                          >
                            <RefreshCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Weight percentage slide bar */}
                    <div className="mt-2.5">
                      <div className="flex items-center justify-between text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
                        <span>Allocation Weight</span>
                        <span>{weight.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-850 h-1 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 dark:bg-indigo-400 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${weight}%` }}
                        ></div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

    </div>
  );
}
