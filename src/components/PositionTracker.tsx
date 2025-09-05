import React from "react";
import { TrendingUp, TrendingDown, X, DollarSign, Clock } from "lucide-react";
import { Position } from "../types";

interface PositionTrackerProps {
  positions: Position[];
  onClosePosition: (positionId: string) => void;
}

export const PositionTracker: React.FC<PositionTrackerProps> = React.memo(
  ({ positions, onClosePosition }) => {
    const formatTime = (timestamp: number) => {
      return new Date(timestamp).toLocaleString();
    };

    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value);
    };

    const getTotalPnL = () => {
      return positions.reduce((total, position) => total + position.pnl, 0);
    };

    const totalPnL = getTotalPnL();

    if (positions.length === 0) {
      return (
        <div className="position-tracker">
          <div className="tracker-header">
            <h3>Positions</h3>
            <span className="position-count">0 positions</span>
          </div>
          <div className="empty-positions">
            <div className="empty-icon">
              <TrendingUp size={48} />
            </div>
            <p>No active positions</p>
            <span>Start trading to see your positions here</span>
          </div>
        </div>
      );
    }

    return (
      <div className="position-tracker">
        <div className="tracker-header">
          <h3>Positions</h3>
          <div className="header-stats">
            <span className="position-count">
              {positions.length} position{positions.length !== 1 ? "s" : ""}
            </span>
            <div
              className={`total-pnl ${totalPnL >= 0 ? "positive" : "negative"}`}
            >
              <DollarSign size={14} />
              <span>{formatCurrency(totalPnL)}</span>
            </div>
          </div>
        </div>

        <div className="positions-list">
          {positions.map((position) => (
            <div key={position.id} className="position-item">
              <div className="position-header">
                <div className="position-info">
                  <div className="position-symbol">
                    <span className="coin">{position.coin}</span>
                    <div className={`side-badge ${position.side}`}>
                      {position.side === "long" ? (
                        <TrendingUp size={12} />
                      ) : (
                        <TrendingDown size={12} />
                      )}
                      <span>{position.side.toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="position-size">
                    {position.size} {position.coin}
                  </div>
                </div>
                <button
                  className="close-position-btn"
                  onClick={() => onClosePosition(position.id)}
                  title="Close position"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="position-details">
                <div className="price-info">
                  <div className="price-row">
                    <span className="label">Entry:</span>
                    <span className="value">
                      {formatCurrency(position.entryPrice)}
                    </span>
                  </div>
                  <div className="price-row">
                    <span className="label">Current:</span>
                    <span className="value">
                      {formatCurrency(position.currentPrice)}
                    </span>
                  </div>
                </div>

                <div className="pnl-info">
                  <div
                    className={`pnl-amount ${
                      position.pnl >= 0 ? "positive" : "negative"
                    }`}
                  >
                    <span className="pnl-value">
                      {formatCurrency(position.pnl)}
                    </span>
                    <span className="pnl-percentage">
                      ({position.pnlPercentage >= 0 ? "+" : ""}
                      {position.pnlPercentage.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>

              <div className="position-meta">
                <div className="timestamp">
                  <Clock size={12} />
                  <span>Opened {formatTime(position.timestamp)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
);
