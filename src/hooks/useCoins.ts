import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import type { Coin } from "../types";

export const MOCK_COINS: Coin[] = [
  { id: "bitcoin", name: "Bitcoin", symbol: "btc", current_price: 68520.50, price_change_percentage_24h: 2.45, market_cap: 1345890201200, total_volume: 28450120400, image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png" },
  { id: "ethereum", name: "Ethereum", symbol: "eth", current_price: 3850.25, price_change_percentage_24h: -1.20, market_cap: 462100450300, total_volume: 15400230100, image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png" },
  { id: "binancecoin", name: "BNB", symbol: "bnb", current_price: 585.10, price_change_percentage_24h: 0.85, market_cap: 86240100500, total_volume: 1240100300, image: "https://assets.coingecko.com/coins/images/825/large/binance-coin-logo.png" },
  { id: "solana", name: "Solana", symbol: "sol", current_price: 165.75, price_change_percentage_24h: 5.67, market_cap: 76420310200, total_volume: 3840290100, image: "https://assets.coingecko.com/coins/images/4128/large/solana.png" },
  { id: "ripple", name: "Ripple", symbol: "xrp", current_price: 0.52, price_change_percentage_24h: -0.45, market_cap: 28840290100, total_volume: 850320100, image: "https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png" },
  { id: "dogecoin", name: "Dogecoin", symbol: "doge", current_price: 0.145, price_change_percentage_24h: 8.12, market_cap: 20950340200, total_volume: 1840290100, image: "https://assets.coingecko.com/coins/images/325/large/dogecoin.png" },
  { id: "cardano", name: "Cardano", symbol: "ada", current_price: 0.46, price_change_percentage_24h: -2.15, market_cap: 16420340100, total_volume: 410390200, image: "https://assets.coingecko.com/coins/images/975/large/cardano.png" },
  { id: "shiba-inu", name: "Shiba Inu", symbol: "shib", current_price: 0.0000224, price_change_percentage_24h: 4.88, market_cap: 13200340200, total_volume: 780290100, image: "https://assets.coingecko.com/coins/images/11939/large/shiba.png" },
  { id: "avalanche-2", name: "Avalanche", symbol: "avax", current_price: 36.40, price_change_percentage_24h: -3.40, market_cap: 14200190200, total_volume: 350290100, image: "https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png" },
  { id: "polkadot", name: "Polkadot", symbol: "dot", current_price: 6.85, price_change_percentage_24h: 1.10, market_cap: 9840290100, total_volume: 180320100, image: "https://assets.coingecko.com/coins/images/12171/large/polkadot.png" },
  { id: "chainlink", name: "Chainlink", symbol: "link", current_price: 15.20, price_change_percentage_24h: -0.75, market_cap: 8940310200, total_volume: 290180200, image: "https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png" },
  { id: "tron", name: "TRON", symbol: "trx", current_price: 0.115, price_change_percentage_24h: 0.35, market_cap: 10120490100, total_volume: 240390100, image: "https://assets.coingecko.com/coins/images/1094/large/tron.png" },
  { id: "matic-network", name: "Polygon", symbol: "matic", current_price: 0.68, price_change_percentage_24h: -1.95, market_cap: 6740290100, total_volume: 210490200, image: "https://assets.coingecko.com/coins/images/4713/large/polygon.png" },
  { id: "uniswap", name: "Uniswap", symbol: "uni", current_price: 7.90, price_change_percentage_24h: 3.12, market_cap: 4740290100, total_volume: 190450200, image: "https://assets.coingecko.com/coins/images/12504/large/uniswap-uni.png" },
  { id: "litecoin", name: "Litecoin", symbol: "ltc", current_price: 82.50, price_change_percentage_24h: 0.95, market_cap: 6140290100, total_volume: 380490200, image: "https://assets.coingecko.com/coins/images/2/large/litecoin.png" }
];

export function useCoins(currency: "inr" | "usd") {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState<boolean>(false);

  const fetchCoins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<Coin[]>(
        "https://api.coingecko.com/api/v3/coins/markets",
        {
          params: {
            vs_currency: currency,
            order: "market_cap_desc",
            per_page: 15,
            page: 1,
          },
          headers: {
            accept: "application/json",
          },
        }
      );
      
      // Ensure the returned data matches the expected Coin structure
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        setCoins(response.data);
        setIsFallback(false);
      } else {
        throw new Error("Invalid API response format");
      }
    } catch (err: any) {
      console.warn("Failed to fetch live coin prices, applying offline fallback. Error:", err.message);
      
      const scaledMock = MOCK_COINS.map(c => {
        if (currency === "usd") return c;
        return {
          ...c,
          current_price: parseFloat((c.current_price * 83.5).toFixed(4)),
          market_cap: Math.round(c.market_cap * 83.5),
          total_volume: Math.round(c.total_volume * 83.5),
        };
      });

      setCoins(scaledMock);
      setIsFallback(true);
      setError("Note: Live CoinGecko API rate limit hit. Displaying offline demo fallback data.");
    } finally {
      setLoading(false);
    }
  }, [currency]);

  useEffect(() => {
    fetchCoins();
  }, [fetchCoins]);

  return { coins, loading, error, isFallback, refreshCoins: fetchCoins };
}
