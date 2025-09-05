import React from "react";
import { TrendingUp, DollarSign } from "lucide-react";
import { MarketData } from "../types";

interface MarketListProps {
  markets: MarketData[];
  selectedCoin: string;
  onSelectCoin: (coin: string) => void;
  loading?: boolean;
}

export const MarketList: React.FC<MarketListProps> = React.memo(
  ({ markets, selectedCoin, onSelectCoin, loading = false }) => {
    if (loading) {
      return (
        <div className="market-list">
          <div className="market-list-header">
            <h3>Markets</h3>
          </div>
          <div className="loading-spinner">
            <div className="spinner"></div>
            <span>Loading markets...</span>
          </div>
        </div>
      );
    }

    return (
      <div className="market-list">
        <div className="market-list-header">
          <h3>Markets</h3>
          <span className="market-count">{markets.length} assets</span>
        </div>
        <div className="market-items">
          {markets.map((market) => {
            const price = parseFloat(market.px);
            const isSelected = market.coin === selectedCoin;

            return (
              <div
                key={market.coin}
                className={`market-item ${isSelected ? "selected" : ""}`}
                onClick={() => onSelectCoin(market.coin)}
              >
                <div className="market-info">
                  <div className="market-symbol">
                    <DollarSign size={16} />
                    <span>{market.coin}</span>
                  </div>
                  <div className="market-price">${price.toFixed(2)}</div>
                </div>
                <div className="market-trend">
                  <TrendingUp size={14} className="trend-up" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);
