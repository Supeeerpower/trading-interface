import React, { useState } from "react";
import { TrendingUp, TrendingDown, Clock, Filter } from "lucide-react";
import { Transaction } from "../types";

interface TransactionHistoryProps {
  transactions: Transaction[];
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = React.memo(
  ({ transactions }) => {
    const [filter, setFilter] = useState<"all" | "buy" | "sell">("all");

    const formatTime = (timestamp: number) => {
      return new Date(timestamp).toLocaleString();
    };

    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value);
    };

    const filteredTransactions = transactions.filter(
      (tx) => filter === "all" || tx.type === filter
    );

    const getTransactionIcon = (type: "buy" | "sell") => {
      return type === "buy" ? (
        <TrendingUp size={16} className="buy-icon" />
      ) : (
        <TrendingDown size={16} className="sell-icon" />
      );
    };

    if (transactions.length === 0) {
      return (
        <div className="transaction-history">
          <div className="history-header">
            <h3>Transaction History</h3>
          </div>
          <div className="empty-transactions">
            <div className="empty-icon">
              <Clock size={48} />
            </div>
            <p>No transactions yet</p>
            <span>Your trading activity will appear here</span>
          </div>
        </div>
      );
    }

    return (
      <div className="transaction-history">
        <div className="history-header">
          <h3>Transaction History</h3>
          <div className="filter-controls">
            <Filter size={16} />
            <select
              value={filter}
              onChange={(e) =>
                setFilter(e.target.value as "all" | "buy" | "sell")
              }
              className="filter-select"
            >
              <option value="all">All ({transactions.length})</option>
              <option value="buy">
                Buy ({transactions.filter((t) => t.type === "buy").length})
              </option>
              <option value="sell">
                Sell ({transactions.filter((t) => t.type === "sell").length})
              </option>
            </select>
          </div>
        </div>

        <div className="transactions-list">
          {filteredTransactions.length === 0 ? (
            <div className="no-results">
              <p>No {filter} transactions found</p>
            </div>
          ) : (
            filteredTransactions
              .sort((a, b) => b.timestamp - a.timestamp)
              .map((transaction) => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-icon">
                    {getTransactionIcon(transaction.type)}
                  </div>

                  <div className="transaction-details">
                    <div className="transaction-main">
                      <span className="transaction-type">
                        {transaction.type.toUpperCase()}
                      </span>
                      <span className="transaction-coin">
                        {transaction.coin}
                      </span>
                    </div>
                    <div className="transaction-meta">
                      <span className="transaction-size">
                        {transaction.size} {transaction.coin}
                      </span>
                      <span className="transaction-price">
                        @ {formatCurrency(transaction.price)}
                      </span>
                    </div>
                  </div>

                  <div className="transaction-value">
                    <div className="value-amount">
                      {formatCurrency(transaction.size * transaction.price)}
                    </div>
                    <div className="value-time">
                      <Clock size={12} />
                      <span>{formatTime(transaction.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>
    );
  }
);
