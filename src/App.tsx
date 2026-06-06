import { useState, useEffect } from "react";
import { useCoins } from "./hooks/useCoins";
import { useChartData } from "./hooks/useChartData";
import type { Coin, HoldingEntry } from "./types";

import Header from "./components/Header";
import DisclaimerBanner from "./components/DisclaimerBanner";
import MiniTicker from "./components/MiniTicker";
import StatCard from "./components/StatCard";
import ChartPanel from "./components/ChartPanel";
import PortfolioPanel from "./components/PortfolioPanel";
import TradeModal from "./components/TradeModal";
import Footer from "./components/Footer";

import { Star, Search, RefreshCw, BarChart2, Star as StarIcon, Briefcase, TrendingUp, TrendingDown, DollarSign } from "lucide-react";

export default function App() {
  const [currency, setCurrency] = useState<"inr" | "usd">(() => {
    const stored = localStorage.getItem("cryptotrack_currency");
    return (stored === "inr" || stored === "usd") ? stored : "inr";
  });

  const { coins, loading: coinsLoading, error: coinsError, isFallback, refreshCoins } = useCoins(currency);
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [chartDays, setChartDays] = useState<number>(7);
  
  const handleChangeCurrency = (newCurr: "inr" | "usd") => {
    setCurrency(newCurr);
    localStorage.setItem("cryptotrack_currency", newCurr);
  };

  // Custom states
  const [search, setSearch] = useState<string>("");
  const [tab, setTab] = useState<"market" | "watchlist" | "portfolio">("market");
  const [tradeTarget, setTradeTarget] = useState<Coin | null>(null);

  // LocalStorage state initializers
  const [cash, setCash] = useState<number>(() => {
    const stored = localStorage.getItem("cryptotrack_cash");
    return stored !== null ? parseFloat(stored) : 10000;
  });

  const [watchlist, setWatchlist] = useState<string[]>(() => {
    const stored = localStorage.getItem("cryptotrack_watchlist");
    return stored ? JSON.parse(stored) : [];
  });
  
  const [holdings, setHoldings] = useState<HoldingEntry[]>(() => {
    const stored = localStorage.getItem("cryptotrack_holdings");
    return stored ? JSON.parse(stored) : [];
  });

  const [dark, setDark] = useState<boolean>(() => {
    const stored = localStorage.getItem("cryptotrack_dark");
    if (stored !== null) return JSON.parse(stored);
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Theme Sync useEffect
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("cryptotrack_dark", JSON.stringify(dark));
  }, [dark]);

  // Set default selection when coins finish loading
  useEffect(() => {
    if (coins.length > 0 && !selectedCoin) {
      setSelectedCoin(coins[0]);
    }
  }, [coins, selectedCoin]);

  // Load chart data
  const { chartData, loading: chartLoading } = useChartData(selectedCoin, chartDays, currency);

  // Stats Card Calculations
  const totalMarketCap = coins.reduce((sum, c) => sum + c.market_cap, 0);
  const gainersCount = coins.filter((c) => c.price_change_percentage_24h > 0).length;
  
  const sortedCoins = [...coins].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
  const topGainer = sortedCoins[0] || null;
  const topLoser = sortedCoins[sortedCoins.length - 1] || null;

  // Watchlist Toggle
  const handleToggleWatchlist = (coinId: string) => {
    setWatchlist((prev) => {
      let next;
      if (prev.includes(coinId)) {
        next = prev.filter((id) => id !== coinId);
      } else {
        next = [...prev, coinId];
      }
      localStorage.setItem("cryptotrack_watchlist", JSON.stringify(next));
      return next;
    });
  };

  // Trade Confirmation Logic
  const handleConfirmTrade = (
    coinId: string,
    coinName: string,
    symbol: string,
    amount: number,
    price: number,
    type: "buy" | "sell"
  ) => {
    // If currency is INR, convert the trade price to USD basis under the hood for storage consistency
    const usdPrice = currency === "inr" ? price / 83.5 : price;
    const usdValue = amount * usdPrice;

    // Update cash balance in state and localStorage
    setCash((prevCash) => {
      const nextCash = type === "buy" ? prevCash - usdValue : prevCash + usdValue;
      localStorage.setItem("cryptotrack_cash", nextCash.toString());
      return nextCash;
    });

    setHoldings((prev) => {
      const existingIdx = prev.findIndex((h) => h.coinId === coinId);
      let updated = [...prev];

      if (type === "buy") {
        if (existingIdx > -1) {
          const current = prev[existingIdx];
          const nextAmount = current.amount + amount;
          const avgBuyPrice = (current.amount * current.buyPrice + amount * usdPrice) / nextAmount;
          updated[existingIdx] = {
            ...current,
            amount: nextAmount,
            buyPrice: avgBuyPrice,
          };
        } else {
          updated.push({
            coinId,
            coinName,
            symbol,
            amount,
            buyPrice: usdPrice,
          });
        }
      } else {
        if (existingIdx > -1) {
          const current = prev[existingIdx];
          const nextAmount = current.amount - amount;
          if (nextAmount <= 0.00001) {
            updated = updated.filter((h) => h.coinId !== coinId);
          } else {
            updated[existingIdx] = {
              ...current,
              amount: nextAmount,
            };
          }
        }
      }
      localStorage.setItem("cryptotrack_holdings", JSON.stringify(updated));
      return updated;
    });
  };

  // Formatter Helpers
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
    }).format(val);
  };

  const formatCompact = (val: number) => {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      notation: "compact",
      compactDisplay: "short",
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(val);
  };

  // Filtering list based on active tab and search query
  const getFilteredCoins = () => {
    const list = tab === "watchlist" ? coins.filter((c) => watchlist.includes(c.id)) : coins;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.symbol.toLowerCase().includes(search.toLowerCase())
    );
  };

  const filteredCoinsList = getFilteredCoins();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      
      {/* Header & Disclaimer */}
      <Header
        dark={dark}
        onToggleTheme={() => setDark(!dark)}
        currency={currency}
        onChangeCurrency={handleChangeCurrency}
      />
      <DisclaimerBanner />
      <MiniTicker coins={coins} currency={currency} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Error / Fallback Notification Banner */}
        {coinsError && (
          <div className="bg-indigo-50/80 dark:bg-indigo-950/20 border border-indigo-200/50 dark:border-indigo-900/30 text-indigo-800 dark:text-indigo-300 p-4 rounded-2xl flex items-center justify-between text-xs sm:text-sm font-semibold">
            <span className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
              </span>
              {coinsError}
            </span>
            <button
              onClick={refreshCoins}
              className="flex items-center gap-1 bg-white hover:bg-gray-50 dark:bg-indigo-950 dark:hover:bg-indigo-900 border border-indigo-200/60 dark:border-indigo-800 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry API
            </button>
          </div>
        )}

        {/* Stats Card Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Market Cap (Top 15)"
            value={coinsLoading ? "..." : formatCompact(totalMarketCap)}
            icon={<DollarSign className="w-5 h-5 text-gray-400" />}
            loading={coinsLoading}
          />
          <StatCard
            title="24h Gainers"
            value={coinsLoading ? "..." : `${gainersCount} / 15`}
            change={`${((gainersCount / 15) * 100).toFixed(0)}% gainers`}
            isPositive={gainersCount >= 7}
            icon={<TrendingUp className="w-5 h-5 text-gray-400" />}
            loading={coinsLoading}
          />
          <StatCard
            title="Top Gainer"
            value={coinsLoading ? "..." : topGainer?.symbol.toUpperCase() || ""}
            change={topGainer ? `+${topGainer.price_change_percentage_24h.toFixed(2)}%` : ""}
            isPositive={true}
            icon={<TrendingUp className="w-5 h-5 text-emerald-500" />}
            loading={coinsLoading}
          />
          <StatCard
            title="Top Loser"
            value={coinsLoading ? "..." : topLoser?.symbol.toUpperCase() || ""}
            change={topLoser ? `${topLoser.price_change_percentage_24h.toFixed(2)}%` : ""}
            isPositive={false}
            icon={<TrendingDown className="w-5 h-5 text-red-500" />}
            loading={coinsLoading}
          />
        </section>

        {/* Responsive Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column (Chart + Table Tabs) */}
          <section className="lg:col-span-2 space-y-6">
            
            {/* Chart Panel */}
            <ChartPanel
              selectedCoin={selectedCoin}
              chartData={chartData}
              loading={chartLoading || coinsLoading}
              days={chartDays}
              onDaysChange={setChartDays}
              isChartFallback={isFallback}
              currency={currency}
            />

            {/* Tab Navigation & Search Bar */}
            <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 rounded-2xl p-4 shadow-sm space-y-4 transition-all duration-200">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                
                {/* Tabs */}
                <div className="flex p-1 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-xl max-w-md w-full sm:w-auto">
                  <button
                    onClick={() => { setTab("market"); setSearch(""); }}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all duration-150 ${
                      tab === "market"
                        ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-100 dark:border-gray-700"
                        : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <BarChart2 className="w-4 h-4" />
                    Market
                  </button>
                  <button
                    onClick={() => { setTab("watchlist"); setSearch(""); }}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all duration-150 ${
                      tab === "watchlist"
                        ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-100 dark:border-gray-700"
                        : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <StarIcon className="w-4 h-4" />
                    Watchlist ({watchlist.length})
                  </button>
                  <button
                    onClick={() => { setTab("portfolio"); setSearch(""); }}
                    className={`lg:hidden flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all duration-150 ${
                      tab === "portfolio"
                        ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-100 dark:border-gray-700"
                        : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <Briefcase className="w-4 h-4" />
                    Portfolio ({holdings.length})
                  </button>
                </div>

                {/* Search box (hide if portfolio tab is selected) */}
                {tab !== "portfolio" && (
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search asset..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-900 text-xs sm:text-sm rounded-xl py-2 pl-9 pr-4 border border-gray-250 dark:border-gray-850 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 placeholder:text-gray-400 dark:placeholder:text-gray-600 text-gray-900 dark:text-white font-medium"
                    />
                  </div>
                )}

              </div>

              {/* Tab Content Panels */}
              {tab === "portfolio" ? (
                <div className="lg:hidden">
                  <PortfolioPanel
                    holdings={holdings}
                    coins={coins}
                    onOpenTrade={(coin) => setTradeTarget(coin)}
                    currency={currency}
                    cash={cash}
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-800 text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <th className="py-3 px-2 text-center w-10">★</th>
                        <th className="py-3 px-4">Asset</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-right">24h %</th>
                        <th className="py-3 px-4 text-right hidden sm:table-cell">Market Cap</th>
                        <th className="py-3 px-4 text-right hidden md:table-cell">Volume</th>
                        <th className="py-3 px-4 text-center">Trade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
                      {coinsLoading ? (
                        [...Array(6)].map((_, idx) => (
                          <tr key={idx} className="animate-pulse">
                            <td className="py-4"><div className="w-5 h-5 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto"></div></td>
                            <td className="py-4"><div className="flex items-center gap-2"><div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div><div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div></div></td>
                            <td className="py-4"><div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div></td>
                            <td className="py-4"><div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div></td>
                            <td className="py-4 hidden sm:table-cell"><div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div></td>
                            <td className="py-4 hidden md:table-cell"><div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div></td>
                            <td className="py-4"><div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded mx-auto"></div></td>
                          </tr>
                        ))
                      ) : filteredCoinsList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-gray-500 dark:text-gray-400 font-medium">
                            No matching assets found.
                          </td>
                        </tr>
                      ) : (
                        filteredCoinsList.map((coin) => {
                          const isStarred = watchlist.includes(coin.id);
                          const isSelected = selectedCoin?.id === coin.id;

                          return (
                            <tr
                              key={coin.id}
                              onClick={() => setSelectedCoin(coin)}
                              className={`group cursor-pointer border-l-2 transition-all duration-150 hover:bg-gray-50/70 dark:hover:bg-gray-800/40 ${
                                isSelected
                                  ? "bg-indigo-50/40 dark:bg-indigo-950/10 border-l-indigo-600 text-indigo-900 dark:text-indigo-300 font-semibold"
                                  : "border-l-transparent"
                              }`}
                            >
                              {/* Star column */}
                              <td className="py-3 px-2 text-center" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => handleToggleWatchlist(coin.id)}
                                  className="focus:outline-none transition-transform active:scale-125"
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      isStarred
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300 dark:text-gray-600 hover:text-yellow-400"
                                    }`}
                                  />
                                </button>
                              </td>

                              {/* Asset Info */}
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2.5">
                                  <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full object-contain" />
                                  <div>
                                    <span className="block text-sm font-bold text-gray-900 dark:text-white leading-tight">
                                      {coin.name}
                                    </span>
                                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                                      {coin.symbol}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* Live Price */}
                              <td className="py-3 px-4 text-right font-bold font-mono text-xs sm:text-sm">
                                {formatCurrency(coin.current_price)}
                              </td>

                              {/* 24h Change */}
                              <td className={`py-3 px-4 text-right font-bold text-xs sm:text-sm ${
                                coin.price_change_percentage_24h >= 0 
                                  ? "text-emerald-500" 
                                  : "text-red-500"
                              }`}>
                                {coin.price_change_percentage_24h >= 0 ? "+" : ""}
                                {coin.price_change_percentage_24h.toFixed(2)}%
                              </td>

                              {/* Market Cap */}
                              <td className="py-3 px-4 text-right text-xs text-gray-500 dark:text-gray-400 font-mono hidden sm:table-cell">
                                {formatCompact(coin.market_cap)}
                              </td>

                              {/* Volume */}
                              <td className="py-3 px-4 text-right text-xs text-gray-500 dark:text-gray-400 font-mono hidden md:table-cell">
                                {formatCompact(coin.total_volume)}
                              </td>

                              {/* Trade Action */}
                              <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => setTradeTarget(coin)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg border border-transparent transition-all duration-150 hover:shadow-md hover:shadow-indigo-500/10 focus:outline-none"
                                >
                                  Trade
                                </button>
                              </td>

                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}

            </div>

          </section>

          {/* Right Column (Portfolio Panel - Desktop only) */}
          <section className="hidden lg:block lg:col-span-1">
            <PortfolioPanel
              holdings={holdings}
              coins={coins}
              onOpenTrade={(coin) => setTradeTarget(coin)}
              currency={currency}
              cash={cash}
            />
          </section>

        </div>

      </main>

      {/* Trade Modal Overlay */}
      {tradeTarget && (
        <TradeModal
          coin={tradeTarget}
          holdings={holdings}
          onClose={() => setTradeTarget(null)}
          onConfirmTrade={handleConfirmTrade}
          currency={currency}
          cash={cash}
        />
      )}

      {/* Footer */}
      <Footer />

    </div>
  );
}
