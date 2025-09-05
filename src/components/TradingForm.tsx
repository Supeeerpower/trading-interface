import React, { useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, Calculator } from "lucide-react";
import { TradingFormData } from "../types";

interface TradingFormProps {
  selectedCoin: string;
  currentPrice: number;
  onTrade: (formData: TradingFormData) => void;
  loading?: boolean;
}

export const TradingForm: React.FC<TradingFormProps> = ({
  selectedCoin,
  currentPrice,
  onTrade,
  loading = false,
}) => {
  const [formData, setFormData] = useState<TradingFormData>({
    coin: selectedCoin,
    side: "long",
    size: 0,
    price: currentPrice,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      coin: selectedCoin,
      price: currentPrice,
    }));
  }, [selectedCoin, currentPrice]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.size <= 0) {
      newErrors.size = "Size must be greater than 0";
    }

    if (formData.price <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onTrade(formData);

    // Reset form
    setFormData((prev) => ({
      ...prev,
      size: 0,
    }));
  };

  const handleInputChange = (
    field: keyof TradingFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const calculateNotional = () => {
    return formData.size * formData.price;
  };

  const setQuickSize = (percentage: number) => {
    const maxSize = 1000; // Assuming max position size
    const quickSize = (maxSize * percentage) / formData.price;
    handleInputChange("size", Math.floor(quickSize * 100) / 100);
  };

  return (
    <div className="trading-form">
      <div className="form-header">
        <h3>Place Order</h3>
        <div className="current-price-display">
          <DollarSign size={16} />
          <span>
            {selectedCoin}: ${currentPrice.toFixed(2)}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="trade-form">
        <div className="form-group">
          <label>Side</label>
          <div className="side-selector">
            <button
              type="button"
              className={`side-btn long ${
                formData.side === "long" ? "active" : ""
              }`}
              onClick={() => handleInputChange("side", "long")}
            >
              <TrendingUp size={16} />
              Long
            </button>
            <button
              type="button"
              className={`side-btn short ${
                formData.side === "short" ? "active" : ""
              }`}
              onClick={() => handleInputChange("side", "short")}
            >
              <TrendingDown size={16} />
              Short
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Size</label>
          <div className="input-with-quick-buttons">
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.size || ""}
              onChange={(e) =>
                handleInputChange("size", parseFloat(e.target.value) || 0)
              }
              placeholder="0.00"
              className={errors.size ? "error" : ""}
            />
            <div className="quick-size-buttons">
              {[0.25, 0.5, 0.75, 1].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className="quick-size-btn"
                  onClick={() => setQuickSize(pct)}
                >
                  {pct * 100}%
                </button>
              ))}
            </div>
          </div>
          {errors.size && <span className="error-message">{errors.size}</span>}
        </div>

        <div className="form-group">
          <label>Price</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.price || ""}
            onChange={(e) =>
              handleInputChange("price", parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className={errors.price ? "error" : ""}
          />
          {errors.price && (
            <span className="error-message">{errors.price}</span>
          )}
        </div>

        <div className="form-group">
          <label>Notional Value</label>
          <div className="notional-display">
            <Calculator size={16} />
            <span>${calculateNotional().toFixed(2)}</span>
          </div>
        </div>

        <button
          type="submit"
          className={`submit-btn ${formData.side}`}
          disabled={loading}
        >
          {loading ? (
            <div className="loading-spinner-small"></div>
          ) : (
            <>
              {formData.side === "long" ? (
                <TrendingUp size={16} />
              ) : (
                <TrendingDown size={16} />
              )}
              {formData.side === "long" ? "Buy" : "Sell"} {selectedCoin}
            </>
          )}
        </button>
      </form>
    </div>
  );
};
