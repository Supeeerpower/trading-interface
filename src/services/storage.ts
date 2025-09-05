import { Position, Transaction } from "../types";

const STORAGE_KEYS = {
  POSITIONS: "trading_positions",
  TRANSACTIONS: "trading_transactions",
} as const;

class StorageService {
  private getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from localStorage for key ${key}:`, error);
      return null;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage for key ${key}:`, error);
    }
  }

  getPositions(): Position[] {
    return this.getItem<Position[]>(STORAGE_KEYS.POSITIONS) || [];
  }

  savePositions(positions: Position[]): void {
    this.setItem(STORAGE_KEYS.POSITIONS, positions);
  }

  getTransactions(): Transaction[] {
    return this.getItem<Transaction[]>(STORAGE_KEYS.TRANSACTIONS) || [];
  }

  saveTransactions(transactions: Transaction[]): void {
    this.setItem(STORAGE_KEYS.TRANSACTIONS, transactions);
  }

  addPosition(position: Position): void {
    const positions = this.getPositions();
    positions.push(position);
    this.savePositions(positions);
  }

  updatePosition(positionId: string, updates: Partial<Position>): void {
    const positions = this.getPositions();
    const index = positions.findIndex((p) => p.id === positionId);
    if (index !== -1) {
      positions[index] = { ...positions[index], ...updates };
      this.savePositions(positions);
    }
  }

  removePosition(positionId: string): void {
    const positions = this.getPositions();
    const filtered = positions.filter((p) => p.id !== positionId);
    this.savePositions(filtered);
  }

  addTransaction(transaction: Transaction): void {
    const transactions = this.getTransactions();
    transactions.push(transaction);
    this.saveTransactions(transactions);
  }

  clearAllData(): void {
    localStorage.removeItem(STORAGE_KEYS.POSITIONS);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
  }
}

export const storageService = new StorageService();
