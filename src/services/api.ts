import axios from "axios";
import { MarketData, MarketMeta, CandleData } from "../types";

const API_BASE_URL = "https://api.hyperliquid.xyz/info";

// Simple cache for API requests
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5000; // 5 seconds

class HyperliquidAPI {
  private async makeRequest<T>(data: any): Promise<T> {
    const cacheKey = JSON.stringify(data);
    const now = Date.now();

    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached && now - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    try {
      const response = await axios.post(API_BASE_URL, data, {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      // Cache the response
      cache.set(cacheKey, { data: response.data, timestamp: now });

      return response.data;
    } catch (error) {
      console.error("API request failed:", error);
      throw new Error("Failed to fetch data from Hyperliquid API");
    }
  }

  async getAllMids(): Promise<Record<string, string>> {
    return this.makeRequest<Record<string, string>>({ type: "allMids" });
  }

  async getMarketMeta(): Promise<MarketMeta> {
    return this.makeRequest<MarketMeta>({ type: "meta" });
  }

  async getCandleSnapshot(
    coin: string,
    interval: string = "1h",
    startTime?: number
  ): Promise<CandleData> {
    const req: any = { coin, interval };
    if (startTime) {
      req.startTime = startTime;
    }

    try {
      const response = await this.makeRequest<CandleData>({
        type: "candleSnapshot",
        req,
      });
      return response;
    } catch (error) {
      console.error("Candle snapshot error:", error);
      // Return a fallback structure
      return {
        coin,
        interval,
        bars: [],
        data: [],
      };
    }
  }

  async getCurrentPrices(): Promise<MarketData[]> {
    const [prices, meta] = await Promise.all([
      this.getAllMids(),
      this.getMarketMeta(),
    ]);

    return meta.universe.map((market) => ({
      coin: market.name,
      px: prices[market.name] || "0",
      sz: "0",
      time: Date.now(),
    }));
  }
}

export const hyperliquidAPI = new HyperliquidAPI();
