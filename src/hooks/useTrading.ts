import { useState, useEffect, useCallback, useMemo } from "react";
import { Position, Transaction, MarketData } from "../types";
import { storageService } from "../services/storage";
import { hyperliquidAPI } from "../services/api";

export const useTrading = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load data from storage on mount
  useEffect(() => {
    const savedPositions = storageService.getPositions();
    const savedTransactions = storageService.getTransactions();
    setPositions(savedPositions);
    setTransactions(savedTransactions);
  }, []);

  // Fetch market data
  const fetchMarketData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await hyperliquidAPI.getCurrentPrices();
      setMarketData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch market data"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Update position prices with current market data
  const updatePositionPrices = useCallback(() => {
    setPositions((prevPositions) => {
      const updated = prevPositions.map((position) => {
        const currentMarket = marketData.find((m) => m.coin === position.coin);
        if (currentMarket) {
          const currentPrice = parseFloat(currentMarket.px);
          const pnl =
            position.side === "long"
              ? (currentPrice - position.entryPrice) * position.size
              : (position.entryPrice - currentPrice) * position.size;
          const pnlPercentage =
            (pnl / (position.entryPrice * position.size)) * 100;

          return {
            ...position,
            currentPrice,
            pnl,
            pnlPercentage,
          };
        }
        return position;
      });

      // Save updated positions to storage
      storageService.savePositions(updated);
      return updated;
    });
  }, [marketData]);

  // Create a new position
  const createPosition = useCallback(
    (
      positionData: Omit<Position, "id" | "timestamp" | "pnl" | "pnlPercentage">
    ) => {
      const newPosition: Position = {
        ...positionData,
        id: `pos_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        pnl: 0,
        pnlPercentage: 0,
      };

      const newTransaction: Transaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: positionData.side === "long" ? "buy" : "sell",
        coin: positionData.coin,
        size: positionData.size,
        price: positionData.entryPrice,
        timestamp: Date.now(),
        positionId: newPosition.id,
      };

      setPositions((prev) => {
        const updated = [...prev, newPosition];
        storageService.savePositions(updated);
        return updated;
      });

      setTransactions((prev) => {
        const updated = [...prev, newTransaction];
        storageService.saveTransactions(updated);
        return updated;
      });

      return newPosition;
    },
    []
  );

  // Close a position
  const closePosition = useCallback(
    (positionId: string) => {
      const position = positions.find((p) => p.id === positionId);
      if (!position) return;

      const closeTransaction: Transaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: position.side === "long" ? "sell" : "buy",
        coin: position.coin,
        size: position.size,
        price: position.currentPrice,
        timestamp: Date.now(),
        positionId: position.id,
      };

      setPositions((prev) => {
        const updated = prev.filter((p) => p.id !== positionId);
        storageService.savePositions(updated);
        return updated;
      });

      setTransactions((prev) => {
        const updated = [...prev, closeTransaction];
        storageService.saveTransactions(updated);
        return updated;
      });
    },
    [positions]
  );

  // Update market data and position prices
  useEffect(() => {
    if (marketData.length > 0) {
      updatePositionPrices();
    }
  }, [marketData, updatePositionPrices]);

  // Auto-refresh market data every 30 seconds
  useEffect(() => {
    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, [fetchMarketData]);

  // Memoized calculations for better performance
  const totalPnL = useMemo(() => {
    return positions.reduce((total, position) => total + position.pnl, 0);
  }, [positions]);

  const totalPositions = useMemo(() => {
    return positions.length;
  }, [positions]);

  const totalTransactions = useMemo(() => {
    return transactions.length;
  }, [transactions]);

  return {
    positions,
    transactions,
    marketData,
    loading,
    error,
    totalPnL,
    totalPositions,
    totalTransactions,
    fetchMarketData,
    createPosition,
    closePosition,
    updatePositionPrices,
  };
};
