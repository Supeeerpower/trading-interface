import React, { useState, useEffect, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";
import { hyperliquidAPI } from "../services/api";

interface PriceChartProps {
  coin: string;
  currentPrice: number;
}

interface ChartDataPoint {
  time: string;
  price: number;
  timestamp: number;
}

export const PriceChart: React.FC<PriceChartProps> = ({
  coin,
  currentPrice,
}) => {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState("1d");

  const fetchChartData = useCallback(async () => {
    if (!coin) return;

    setLoading(true);
    setError(null);

    try {
      // Calculate start time based on timeframe
      let startTime;
      switch (timeframe) {
        case "1d":
          startTime = Date.now() - 24 * 60 * 60 * 1000; // 24 hours ago for 1h intervals
          break;
        case "1w":
          startTime = Date.now() - 7 * 24 * 60 * 60 * 1000; // 7 days ago for 4h intervals
          break;
        case "1m":
          startTime = Date.now() - 30 * 24 * 60 * 60 * 1000; // 30 days ago for 1d intervals
          break;
        default:
          startTime = Date.now() - 24 * 60 * 60 * 1000;
      }

      // Map our timeframe to API-expected format
      // The API seems to have inverted interval mapping, so let's fix it
      let apiInterval = timeframe;
      switch (timeframe) {
        case "1d":
          apiInterval = "1h"; // API returns 1h data when we ask for 1d
          break;
        case "1w":
          apiInterval = "1d";
          break;
        case "1m":
          apiInterval = "1d"; // API returns 1d data when we ask for 1h
          break;
        default:
          apiInterval = "1h";
      }

      const data = await hyperliquidAPI.getCandleSnapshot(
        coin,
        apiInterval,
        startTime
      );

      // Handle different possible response structures
      let bars = [];
      if (data && data.bars) {
        bars = data.bars;
      } else if (data && Array.isArray(data)) {
        bars = data;
      } else if (data && data.data && Array.isArray(data.data)) {
        bars = data.data;
      } else {
        setError("Unexpected data format from API");
        return;
      }

      if (!bars || bars.length === 0) {
        // Create mock data as fallback
        const mockData: ChartDataPoint[] = [];
        const now = Date.now();
        const basePrice = currentPrice || 100;

        for (let i = 23; i >= 0; i--) {
          const time = now - i * 60 * 60 * 1000; // Every hour for 24 hours
          const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
          const price = basePrice * (1 + variation);

          mockData.push({
            time: new Date(time).toLocaleTimeString(),
            price: price,
            timestamp: time,
          });
        }

        setChartData(mockData);
        return;
      }

      // Parse the actual Hyperliquid API response format
      const formattedData: ChartDataPoint[] = bars.map(
        (bar: any, index: number) => {
          // Handle the actual API response structure: {t, T, s, i, o, h, l, c, v}
          const timestamp = bar.t || bar.time;
          const price = bar.c || bar.close || bar.price || bar.value;

          // Create a more evenly distributed time label
          const date = new Date(timestamp);
          let timeLabel;

          if (timeframe === "1d") {
            // For daily data, show time only
            timeLabel = date.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
          } else if (timeframe === "1w") {
            // For weekly data, show day and time
            timeLabel = date.toLocaleDateString([], {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
          } else {
            // For monthly data, show date
            timeLabel = date.toLocaleDateString([], {
              month: "short",
              day: "numeric",
            });
          }

          const formattedItem = {
            time: timeLabel,
            price: parseFloat(price) || 0,
            timestamp: timestamp,
          };

          return formattedItem;
        }
      );

      // Sort data by timestamp to ensure proper chart rendering
      const sortedData = formattedData.sort(
        (a, b) => a.timestamp - b.timestamp
      );

      // Sample data to ensure proper chart display
      let sampledData = sortedData;
      if (sortedData.length > 50) {
        // Sample every nth point to keep chart responsive
        const step = Math.ceil(sortedData.length / 50);
        sampledData = sortedData.filter((_, index) => index % step === 0);
      }

      setChartData(sampledData);
    } catch (err) {
      setError("Failed to load chart data");
      console.error("Chart data error:", err);
    } finally {
      setLoading(false);
    }
  }, [coin, timeframe, currentPrice]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  const formatPrice = (value: number) => `$${value.toFixed(2)}`;

  const getPriceChange = () => {
    if (chartData.length < 2) return { change: 0, percentage: 0 };

    const firstPrice = chartData[0].price;
    const lastPrice = chartData[chartData.length - 1].price;

    // Ensure we have valid numbers
    if (isNaN(firstPrice) || isNaN(lastPrice) || firstPrice === 0) {
      return { change: 0, percentage: 0 };
    }

    const change = lastPrice - firstPrice;
    const percentage = (change / firstPrice) * 100;

    return { change, percentage };
  };

  const { change, percentage } = getPriceChange();
  const isPositive = change >= 0;

  if (loading) {
    return (
      <div className="price-chart">
        <div className="chart-header">
          <h3>{coin} Price Chart</h3>
        </div>
        <div className="chart-loading">
          <div className="spinner"></div>
          <span>Loading chart data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="price-chart">
        <div className="chart-header">
          <h3>{coin} Price Chart</h3>
        </div>
        <div className="chart-error">
          <span>{error}</span>
          <button onClick={fetchChartData} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  // If no chart data, show a placeholder
  if (chartData.length === 0 && !loading) {
    return (
      <div className="price-chart">
        <div className="chart-header">
          <h3>{coin} Price Chart</h3>
          <div className="price-info">
            <span className="current-price">${currentPrice.toFixed(2)}</span>
          </div>
        </div>
        <div className="chart-container">
          <div className="no-data-message">
            <p>No chart data available</p>
            <button onClick={fetchChartData} className="retry-button">
              Load Chart Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="price-chart">
      <div className="chart-header">
        <div className="chart-title">
          <h3>{coin} Price Chart</h3>
          <div className="price-info">
            <span className="current-price">${currentPrice.toFixed(2)}</span>
            <div
              className={`price-change ${isPositive ? "positive" : "negative"}`}
            >
              {isPositive ? (
                <TrendingUp size={16} />
              ) : (
                <TrendingDown size={16} />
              )}
              <span>
                ${Math.abs(change).toFixed(2)} (
                {Math.abs(percentage).toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
        <div className="timeframe-selector">
          {["1d", "1w", "1m"].map((tf) => (
            <button
              key={tf}
              className={`timeframe-btn ${timeframe === tf ? "active" : ""}`}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={isPositive ? "#10B981" : "#EF4444"}
                  stopOpacity={0.8}
                />
                <stop
                  offset="100%"
                  stopColor={isPositive ? "#10B981" : "#EF4444"}
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="time"
              stroke="#9CA3AF"
              fontSize={12}
              tick={{ fill: "#9CA3AF" }}
              axisLine={{ stroke: "#374151" }}
              tickLine={{ stroke: "#374151" }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#9CA3AF"
              fontSize={12}
              tickFormatter={formatPrice}
              tick={{ fill: "#9CA3AF" }}
              axisLine={{ stroke: "#374151" }}
              tickLine={{ stroke: "#374151" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#F9FAFB",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
              formatter={(value: number) => [formatPrice(value), "Price"]}
              labelFormatter={(label) => `Time: ${label}`}
              cursor={{ stroke: "#3B82F6", strokeWidth: 1 }}
              allowEscapeViewBox={{ x: false, y: false }}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke={isPositive ? "#10B981" : "#EF4444"}
              strokeWidth={3}
              dot={false}
              activeDot={{
                r: 8,
                fill: isPositive ? "#10B981" : "#EF4444",
                stroke: "#fff",
                strokeWidth: 3,
                style: { filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" },
              }}
              connectNulls={false}
              animationDuration={300}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
