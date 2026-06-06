import { useState, useEffect } from "react";
import type { Coin, HoldingEntry } from "../types";
import { X, AlertCircle, CheckCircle2, Wallet, Coins } from "lucide-react";

interface TradeModalProps {
  coin: Coin | null;
  holdings: HoldingEntry[];
  onClose: () => void;
  onConfirmTrade: (
    coinId: string,
    coinName: string,
    symbol: string,
    amount: number,
    price: number,
    type: "buy" | "sell"
  ) => void;
  currency: "inr" | "usd";
  cash: number;
}

export default function TradeModal({ coin, holdings, onClose, onConfirmTrade, currency, cash }: TradeModalProps) {
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [amountStr, setAmountStr] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Reset states when coin changes
  useEffect(() => {
    setAmountStr("");
    setError(null);
    setSuccessMsg(null);
    setTradeType("buy");
  }, [coin]);

  if (!coin) return null;

  // Find existing holding info
  const existingHolding = holdings.find((h) => h.coinId === coin.id);
  const currentAmount = existingHolding?.amount ?? 0;

  // Conversions
  const cashActive = currency === "inr" ? cash * 83.5 : cash;

  // Calculations
  const amount = parseFloat(amountStr) || 0;
  const totalCost = amount * coin.current_price;

  // Format currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(val);
  };

  const handlePercentageClick = (percent: number) => {
    setError(null);
    setSuccessMsg(null);
    if (tradeType === "buy") {
      // Calculate amount based on available cash spending
      if (cashActive <= 0) {
        setError("You have no cash available to execute a buy trade.");
        return;
      }
      const spendAmount = cashActive * (percent / 100);
      const calculatedCoinAmount = spendAmount / coin.current_price;
      // Truncate to 6 decimal places to avoid floating point anomalies in inputs
      setAmountStr(parseFloat(calculatedCoinAmount.toFixed(6)).toString());
    } else {
      // Calculate amount based on held coin quantity
      if (currentAmount <= 0) {
        setError(`You do not hold any ${coin.symbol.toUpperCase()} to sell.`);
        return;
      }
      const calculateCoinAmount = currentAmount * (percent / 100);
      setAmountStr(parseFloat(calculateCoinAmount.toFixed(6)).toString());
    }
  };

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount greater than 0");
      return;
    }

    if (tradeType === "buy" && totalCost > cashActive) {
      setError(
        `Insufficient cash balance. This trade costs ${formatCurrency(totalCost)}, but you only have ${formatCurrency(
          cashActive
        )} available.`
      );
      return;
    }

    if (tradeType === "sell" && amount > currentAmount) {
      setError(
        `Insufficient asset balance. You hold ${currentAmount.toLocaleString(undefined, {
          maximumFractionDigits: 6,
        })} ${coin.symbol.toUpperCase()} but tried to sell ${amount.toLocaleString(
          undefined,
          { maximumFractionDigits: 6 }
        )} ${coin.symbol.toUpperCase()}.`
      );
      return;
    }

    // Process simulated trade
    onConfirmTrade(coin.id, coin.name, coin.symbol, amount, coin.current_price, tradeType);

    setSuccessMsg(
      `Successfully simulated ${tradeType === "buy" ? "buying" : "selling"} ${amount.toLocaleString(
        undefined,
        { maximumFractionDigits: 6 }
      )} ${coin.symbol.toUpperCase()}!`
    );
    setAmountStr("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl transition-all duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-900/10">
          <div className="flex items-center space-x-3">
            <img src={coin.image} alt={coin.name} className="w-9 h-9 rounded-full object-contain bg-white p-0.5" />
            <div>
              <h3 className="font-extrabold text-gray-950 dark:text-white text-base sm:text-lg">
                Simulate Trade
              </h3>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                {coin.name} · {coin.symbol.toUpperCase()}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-gray-150 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-700 dark:hover:text-white transition-all duration-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleTradeSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Cash & Balance info grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800/80 p-3 rounded-2xl flex items-center space-x-2.5">
              <Wallet className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 dark:text-gray-500 block leading-none">
                  Available Cash
                </span>
                <span className="font-extrabold text-gray-900 dark:text-white font-mono text-xs block mt-1">
                  {formatCurrency(cashActive)}
                </span>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800/80 p-3 rounded-2xl flex items-center space-x-2.5">
              <Coins className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 dark:text-gray-500 block leading-none">
                  Held Balance
                </span>
                <span className="font-extrabold text-gray-900 dark:text-white font-mono text-xs block mt-1">
                  {currentAmount.toLocaleString(undefined, { maximumFractionDigits: 6 })} {coin.symbol.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Buy/Sell Toggles */}
          <div className="flex p-1 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-2xl shadow-inner">
            <button
              type="button"
              onClick={() => {
                setTradeType("buy");
                setError(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all duration-200 ${
                tradeType === "buy"
                  ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/10"
                  : "text-gray-400 hover:text-gray-800 dark:hover:text-gray-250"
              }`}
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => {
                setTradeType("sell");
                setError(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all duration-200 ${
                tradeType === "sell"
                  ? "bg-red-500 text-white shadow-md shadow-red-500/10"
                  : "text-gray-400 hover:text-gray-800 dark:hover:text-gray-250"
              }`}
            >
              SELL
            </button>
          </div>

          {/* Amount Input & Percentage buttons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Amount ({coin.symbol.toUpperCase()})
              </label>
              <span className="text-[10px] font-bold text-gray-400">
                1 {coin.symbol.toUpperCase()} = {formatCurrency(coin.current_price)}
              </span>
            </div>
            
            <div className="relative">
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                disabled={!!successMsg}
                className="w-full bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 rounded-2xl py-3.5 px-4 text-gray-900 dark:text-white font-extrabold font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/25 placeholder:text-gray-300 dark:placeholder:text-gray-700 text-sm"
                required
              />
            </div>

            {/* Quick Percentage Selection Buttons */}
            <div className="grid grid-cols-4 gap-2 pt-1.5">
              {[25, 50, 75, 100].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePercentageClick(p)}
                  disabled={!!successMsg}
                  className="py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 text-[10px] font-bold text-gray-550 dark:text-gray-400 hover:border-indigo-500 hover:text-indigo-500 dark:hover:border-indigo-500 transition-all duration-150 cursor-pointer"
                >
                  {p === 100 ? "MAX" : `${p}%`}
                </button>
              ))}
            </div>
          </div>

          {/* Cost breakdown */}
          <div className="border-t border-gray-100 dark:border-gray-700/60 pt-4 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
              Total ({tradeType === "buy" ? "Cost" : "Proceeds"})
            </span>
            <span className={`font-black text-xl font-mono ${tradeType === "buy" ? "text-emerald-500" : "text-indigo-500 dark:text-indigo-400"}`}>
              {formatCurrency(totalCost)}
            </span>
          </div>

          {/* Status Message Area */}
          {error && (
            <div className="flex items-start space-x-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400 rounded-2xl text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start space-x-2 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-2xl text-xs font-medium animate-bounce-short">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center space-x-3 pt-1">
            {successMsg ? (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-extrabold rounded-2xl text-sm transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
              >
                Done
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3.5 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-white font-extrabold rounded-2xl text-sm border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-650 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 py-3.5 font-extrabold rounded-2xl text-sm text-white shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer ${
                    tradeType === "buy"
                      ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/10"
                      : "bg-red-500 hover:bg-red-600 shadow-red-500/10"
                  }`}
                >
                  Confirm {tradeType === "buy" ? "Buy" : "Sell"}
                </button>
              </>
            )}
          </div>
        </form>

      </div>
    </div>
  );
}
