import React, { useState } from "react";
import { TrendingUp, RefreshCw, AlertCircle } from "lucide-react";
import { useTrading } from "./hooks/useTrading";
import { MarketList } from "./components/MarketList";
import { PriceChart } from "./components/PriceChart";
import { TradingForm } from "./components/TradingForm";
import { PositionTracker } from "./components/PositionTracker";
import { TransactionHistory } from "./components/TransactionHistory";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { TradingFormData } from "./types";
import "./App.css";

function App() {
  const {
    positions,
    transactions,
    marketData,
    loading,
    error,
    fetchMarketData,
    createPosition,
    closePosition,
  } = useTrading();

  const [selectedCoin, setSelectedCoin] = useState("ETH");
  const [activeTab, setActiveTab] = useState<"positions" | "history">(
    "positions"
  );

  const selectedMarket = marketData.find((m) => m.coin === selectedCoin);
  const currentPrice = selectedMarket ? parseFloat(selectedMarket.px) : 0;

  const handleTrade = (formData: TradingFormData) => {
    createPosition({
      coin: formData.coin,
      side: formData.side,
      size: formData.size,
      entryPrice: formData.price,
      currentPrice: formData.price,
    });
  };

  const handleRefresh = () => {
    fetchMarketData();
  };

  return (
    <ErrorBoundary>
      <div className="App">
        <header className="app-header">
          <div className="header-content">
            <div className="logo">
              <TrendingUp size={24} />
              <h1>Trading Interface</h1>
            </div>
            <div className="header-actions">
              <button
                className="refresh-btn"
                onClick={handleRefresh}
                disabled={loading}
              >
                <RefreshCw size={16} className={loading ? "spinning" : ""} />
                Refresh
              </button>
            </div>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <AlertCircle size={16} />
            <span>{error}</span>
            <button onClick={handleRefresh} className="retry-btn">
              Retry
            </button>
          </div>
        )}

        <main className="app-main">
          <div className="app-layout">
            <div className="left-panel">
              <MarketList
                markets={marketData}
                selectedCoin={selectedCoin}
                onSelectCoin={setSelectedCoin}
                loading={loading}
              />

              <TradingForm
                selectedCoin={selectedCoin}
                currentPrice={currentPrice}
                onTrade={handleTrade}
                loading={loading}
              />
            </div>

            <div className="right-panel">
              <PriceChart coin={selectedCoin} currentPrice={currentPrice} />

              <div className="bottom-section">
                <div className="tab-navigation">
                  <button
                    className={`tab-btn ${
                      activeTab === "positions" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("positions")}
                  >
                    Positions ({positions.length})
                  </button>
                  <button
                    className={`tab-btn ${
                      activeTab === "history" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("history")}
                  >
                    History ({transactions.length})
                  </button>
                </div>

                <div className="tab-content">
                  {activeTab === "positions" ? (
                    <PositionTracker
                      positions={positions}
                      onClosePosition={closePosition}
                    />
                  ) : (
                    <TransactionHistory transactions={transactions} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
