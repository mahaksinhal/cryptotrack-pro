import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import type { ChartPoint, Coin } from "../types";

// Seed-based deterministic random walk generator for realistic offline mock historical data
function generateMockHistory(coinId: string, days: number, currentPrice: number): ChartPoint[] {
  const points: ChartPoint[] = [];
  const now = new Date();
  
  let seed = 0;
  for (let i = 0; i < coinId.length; i++) {
    seed += coinId.charCodeAt(i);
  }
  seed += days;

  const lcg = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // We want to generate ~24 points for 7 days (every 8 hrs), ~28 points for 14 days (every 12 hrs), ~30 points for 30 days (daily)
  let steps = 30;
  let timeStepHours = 24;
  if (days === 7) {
    steps = 21;
    timeStepHours = 8;
  } else if (days === 14) {
    steps = 28;
    timeStepHours = 12;
  }

  // Start the walk backwards from currentPrice, adding historical points
  let tempPrice = currentPrice;
  const tempPoints: ChartPoint[] = [];

  for (let i = 0; i < steps; i++) {
    const date = new Date(now.getTime() - i * timeStepHours * 60 * 60 * 1000);
    let label = "";
    
    if (days === 7) {
      label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " + date.toLocaleTimeString("en-US", { hour: "numeric", hour12: true });
    } else {
      label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    tempPoints.push({
      time: label,
      price: parseFloat(tempPrice.toFixed(4))
    });

    // Random walk step backwards
    // Subtract a random change: since we are going backward, we do the inverse of a forward change
    // An upward bias forward means downward bias backward
    const change = (lcg() - 0.49) * 0.04; 
    tempPrice = tempPrice / (1 + change);
    if (tempPrice <= 0) tempPrice = 0.0001;
  }

  // Reverse so it's in chronological order
  points.push(...tempPoints.reverse());

  // Ensure the absolute last point matches currentPrice exactly
  if (points.length > 0) {
    points[points.length - 1].price = currentPrice;
  }

  return points;
}

export function useChartData(selectedCoin: Coin | null, days: number, currency: "inr" | "usd") {
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchChartData = useCallback(async () => {
    if (!selectedCoin) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${selectedCoin.id}/market_chart`,
        {
          params: {
            vs_currency: currency,
            days: days.toString(),
          },
          headers: {
            accept: "application/json",
          },
        }
      );

      if (response.data && response.data.prices && Array.isArray(response.data.prices)) {
        const prices: [number, number][] = response.data.prices;
        
        // Downsample if there are too many data points (e.g. hourly points in 7D/14D) to make chart render fast
        // Let's target around 30-40 points max for rendering
        const targetSize = 40;
        const step = Math.max(1, Math.floor(prices.length / targetSize));
        
        const mappedData: ChartPoint[] = [];
        for (let i = 0; i < prices.length; i += step) {
          const [timestamp, price] = prices[i];
          const date = new Date(timestamp);
          let timeLabel = "";
          
          if (days <= 7) {
            timeLabel = date.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " + date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
          } else {
            timeLabel = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
          }
          
          mappedData.push({
            time: timeLabel,
            price: price,
          });
        }

        // Add the actual current price at the end to make it fully up-to-date
        const lastDate = new Date();
        mappedData.push({
          time: lastDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " + lastDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          price: selectedCoin.current_price
        });

        setChartData(mappedData);
      } else {
        throw new Error("Invalid chart data structure");
      }
    } catch (err: any) {
      console.warn(`Failed to fetch chart data for ${selectedCoin.id}, using mock walk. Error:`, err.message);
      // Generate mock chart data based on seed and coin price
      const mockData = generateMockHistory(selectedCoin.id, days, selectedCoin.current_price);
      setChartData(mockData);
      setError("Note: Live historical data unavailable. Displaying simulated trend.");
    } finally {
      setLoading(false);
    }
  }, [selectedCoin, days, currency]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  return { chartData, loading, error, refreshChart: fetchChartData };
}
