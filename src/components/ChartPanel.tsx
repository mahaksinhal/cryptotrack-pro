import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { Coin, ChartPoint } from "../types";
import { Loader2, TrendingUp, TrendingDown } from "lucide-react";

interface ChartPanelProps {
  selectedCoin: Coin | null;
  chartData: ChartPoint[];
  loading: boolean;
  days: number;
  onDaysChange: (days: number) => void;
  isChartFallback?: boolean;
  currency: "inr" | "usd";
}

export default function ChartPanel({
  selectedCoin,
  chartData,
  loading,
  days,
  onDaysChange,
  isChartFallback = false,
  currency,
}: ChartPanelProps) {
  if (!selectedCoin) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 rounded-2xl p-6 h-[400px] flex items-center justify-center">
        <span className="text-gray-500 dark:text-gray-400 font-medium">Select a coin to view historical trends</span>
      </div>
    );
  }

  // Calculate high, low, and trend
  const prices = chartData.map((d) => d.price);
  const highPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0;
  
  const firstPrice = chartData[0]?.price ?? 0;
  const lastPrice = chartData[chartData.length - 1]?.price ?? 0;
  const isUp = lastPrice >= firstPrice;
  const percentageDiff = firstPrice > 0 ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0;

  // Format currency helper
  const formatCurrency = (val: number) => {
    const locale = currency === "inr" ? "en-IN" : "en-US";
    if (val >= 1000) {
      return new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase(), minimumFractionDigits: 2 }).format(val);
    }
    if (val >= 1) {
      return new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase(), minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(val);
    }
    return new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase(), minimumFractionDigits: 2, maximumFractionDigits: 6 }).format(val);
  };

  const trendColor = isUp ? "#10b981" : "#ef4444"; // Emerald vs Red
  const gradientId = `chartGradient_${selectedCoin.id}`;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 rounded-2xl p-6 shadow-sm flex flex-col justify-between transition-all duration-200">
      
      {/* Header section of Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-700/60 gap-4">
        
        {/* Coin info */}
        <div className="flex items-center space-x-4">
          <img src={selectedCoin.image} alt={selectedCoin.name} className="w-12 h-12 rounded-full object-contain bg-gray-50 dark:bg-gray-900/50 p-1" />
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                {selectedCoin.name}
              </h2>
              <span className="text-xs uppercase font-bold text-gray-400 bg-gray-50 dark:bg-gray-900 px-2 py-0.5 rounded border border-gray-100 dark:border-gray-850">
                {selectedCoin.symbol}
              </span>
            </div>
            
            <div className="flex items-baseline space-x-3 mt-1">
              <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">
                {formatCurrency(selectedCoin.current_price)}
              </span>
              <span className={`flex items-center text-sm font-semibold ${
                selectedCoin.price_change_percentage_24h >= 0 
                  ? "text-emerald-600 dark:text-emerald-400" 
                  : "text-red-600 dark:text-red-400"
              }`}>
                {selectedCoin.price_change_percentage_24h >= 0 ? "+" : ""}
                {selectedCoin.price_change_percentage_24h.toFixed(2)}%
                <span className="text-xs text-gray-400 font-normal ml-1">(24h)</span>
              </span>
            </div>
          </div>
        </div>

        {/* Filters and Metadata */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Days filters */}
          <div className="flex p-1 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-xl">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => onDaysChange(d)}
                disabled={loading}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${
                  days === d
                    ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-100 dark:border-gray-700"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white border border-transparent"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Metrics Row (High / Low / Period Trend) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 py-4 text-center">
        <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800/40">
          <span className="block text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Period High</span>
          <span className="block font-bold text-gray-800 dark:text-gray-200 mt-0.5 font-mono text-xs sm:text-sm">
            {formatCurrency(highPrice)}
          </span>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800/40">
          <span className="block text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Period Low</span>
          <span className="block font-bold text-gray-800 dark:text-gray-200 mt-0.5 font-mono text-xs sm:text-sm">
            {formatCurrency(lowPrice)}
          </span>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800/40">
          <span className="block text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Period Change</span>
          <span className={`inline-flex items-center font-bold mt-0.5 text-xs sm:text-sm ${
            isUp ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
          }`}>
            {isUp ? <TrendingUp className="w-3.5 h-3.5 mr-1" /> : <TrendingDown className="w-3.5 h-3.5 mr-1" />}
            {isUp ? "+" : ""}
            {percentageDiff.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Chart container */}
      <div className="relative h-[250px] sm:h-[300px] w-full mt-2">
        {loading && (
          <div className="absolute inset-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center rounded-xl">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mt-2">Updating historical chart...</span>
          </div>
        )}

        {isChartFallback && !loading && (
          <div className="absolute top-2 right-2 z-10 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/50 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 px-2 py-1 rounded-lg text-[10px] font-bold">
            Simulated Trend Data
          </div>
        )}

        {chartData.length === 0 && !loading ? (
          <div className="w-full h-full flex items-center justify-center text-gray-450 dark:text-gray-500 text-sm font-semibold">
            No chart data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={trendColor} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={trendColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                stroke="currentColor" 
                className="text-gray-100 dark:text-gray-800/80" 
                strokeDasharray="3 3" 
                vertical={false} 
              />
              <XAxis 
                dataKey="time" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fill: "#9ca3af", fontSize: 10, fontWeight: "500" }}
                dy={10}
                interval="preserveStartEnd"
              />
              <YAxis 
                domain={["auto", "auto"]}
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(tick) => {
                  if (currency === "inr") {
                    if (tick >= 10000000) return `₹${(tick / 10000000).toFixed(1)}Cr`;
                    if (tick >= 100000) return `₹${(tick / 100000).toFixed(1)}L`;
                    if (tick >= 1000) return `₹${(tick / 1000).toFixed(1)}k`;
                    return `₹${tick.toFixed(2)}`;
                  } else {
                    if (tick >= 1000) return `$${(tick / 1000).toFixed(1)}k`;
                    if (tick >= 1) return `$${tick.toFixed(2)}`;
                    return `$${tick.toFixed(4)}`;
                  }
                }}
                tick={{ fill: "#9ca3af", fontSize: 10, fontWeight: "500" }}
                dx={-5}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const price = payload[0].value as number;
                    const time = payload[0].payload.time;
                    return (
                      <div className="backdrop-blur-md bg-gray-950/90 dark:bg-gray-900/90 border border-gray-800 text-white p-3 rounded-xl shadow-xl text-xs font-semibold">
                        <p className="text-gray-400 mb-1">{time}</p>
                        <p className="font-mono text-indigo-400 text-sm font-bold">
                          {formatCurrency(price)}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={trendColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  );
}
