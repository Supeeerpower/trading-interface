# Trading Interface

A modern, responsive trading interface built with React and TypeScript that allows users to paper trade crypto assets with real-time price data from the Hyperliquid API.

## 🚀 Features

### Core Functionality

- **Real-time Price Data**: Live market data from Hyperliquid API
- **Asset Selection**: Browse and select from multiple crypto assets
- **Paper Trading**: Create and manage simulated positions
- **Position Tracking**: Monitor active positions with real-time P&L calculations
- **Transaction History**: Complete record of all trading activity
- **Price Charts**: Interactive price charts with multiple timeframes

### Technical Features

- **TypeScript**: Full type safety throughout the application
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Persistent Storage**: Local storage for positions and transaction history
- **Error Handling**: Comprehensive error handling and user feedback
- **Loading States**: Smooth loading indicators and skeleton screens
- **Real-time Updates**: Automatic price updates every 30 seconds

## 🛠️ Tech Stack

- **React 18** with TypeScript
- **Recharts** for data visualization
- **Lucide React** for icons
- **Axios** for API requests
- **CSS3** with modern features (Grid, Flexbox, Custom Properties)

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd trading-interface
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Architecture

### Project Structure

```
src/
├── components/          # React components
│   ├── MarketList.tsx   # Asset selection and market data
│   ├── PriceChart.tsx   # Interactive price charts
│   ├── TradingForm.tsx  # Order placement form
│   ├── PositionTracker.tsx # Position management
│   └── TransactionHistory.tsx # Transaction records
├── hooks/               # Custom React hooks
│   └── useTrading.ts    # Main trading state management
├── services/            # External service integrations
│   ├── api.ts          # Hyperliquid API client
│   └── storage.ts      # Local storage management
├── types/              # TypeScript type definitions
│   └── index.ts        # Shared type definitions
└── App.tsx             # Main application component
```

### State Management

The application uses a custom `useTrading` hook that manages:

- **Market Data**: Real-time price information
- **Positions**: Active trading positions with P&L calculations
- **Transactions**: Complete trading history
- **Loading States**: UI feedback for async operations
- **Error Handling**: User-friendly error messages

### Data Flow

1. **API Integration**: Hyperliquid API provides market data
2. **State Management**: Custom hook manages application state
3. **Persistence**: Local storage maintains data between sessions
4. **Real-time Updates**: Automatic refresh every 30 seconds
5. **UI Updates**: React components reactively update based on state changes

## 🔌 API Integration

### Hyperliquid API Endpoints

- **Market Data**: `POST /info` with `{"type": "allMids"}`
- **Asset Metadata**: `POST /info` with `{"type": "meta"}`
- **Price History**: `POST /info` with `{"type": "candleSnapshot"}`

### Error Handling

- Network timeout handling (10 seconds)
- Retry mechanisms for failed requests
- User-friendly error messages
- Graceful degradation when API is unavailable

## 💾 Data Persistence

### Local Storage

- **Positions**: Active trading positions with metadata
- **Transactions**: Complete transaction history
- **Automatic Sync**: Data persists between browser sessions

### Data Structure

```typescript
interface Position {
  id: string;
  coin: string;
  side: "long" | "short";
  size: number;
  entryPrice: number;
  currentPrice: number;
  timestamp: number;
  pnl: number;
  pnlPercentage: number;
}

interface Transaction {
  id: string;
  type: "buy" | "sell";
  coin: string;
  size: number;
  price: number;
  timestamp: number;
  positionId?: string;
}
```

## 🎨 Design System

### Color Palette

- **Primary**: Blue (#3B82F6) for interactive elements
- **Success**: Green (#10B981) for positive values and long positions
- **Danger**: Red (#EF4444) for negative values and short positions
- **Background**: Dark theme with slate colors (#0F172A, #1E293B)
- **Text**: High contrast white and gray tones

### Typography

- **Font**: System font stack for optimal performance
- **Hierarchy**: Clear heading and body text distinctions
- **Accessibility**: High contrast ratios for readability

### Responsive Design

- **Desktop**: Two-column layout with sidebar and main content
- **Tablet**: Stacked layout with optimized spacing
- **Mobile**: Single-column layout with touch-friendly interactions

## 🚀 Performance Optimizations

### Code Splitting

- Component-based architecture for efficient bundling
- Lazy loading for non-critical components

### State Management

- Minimal re-renders through proper state structure
- Memoized calculations for P&L and price changes
- Efficient data updates without full state replacement

### API Optimization

- Request deduplication to prevent duplicate API calls
- Caching strategies for market data
- Optimistic updates for better user experience

## 🧪 Testing Strategy

### Manual Testing Checklist

- [ ] Market data loads correctly
- [ ] Position creation and management
- [ ] Real-time price updates
- [ ] Data persistence across sessions
- [ ] Responsive design on different screen sizes
- [ ] Error handling for network failures
- [ ] Form validation and user input handling

### Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🔧 Development

### Available Scripts

- `npm start`: Start development server
- `npm run build`: Build for production
- `npm test`: Run test suite
- `npm run eject`: Eject from Create React App

### Code Style

- TypeScript strict mode enabled
- ESLint configuration for code quality
- Prettier for consistent formatting
- Component-based architecture

## 📱 Mobile Experience

### Touch Interactions

- Large touch targets for buttons and inputs
- Swipe gestures for navigation
- Optimized form layouts for mobile keyboards

### Performance

- Optimized bundle size for mobile networks
- Efficient rendering for lower-powered devices
- Progressive loading for better perceived performance

## 🔮 Future Enhancements

### Potential Features

- **Advanced Charting**: More chart types and technical indicators
- **Portfolio Analytics**: Performance metrics and risk analysis
- **Dark/Light Mode**: Theme switching capability
- **Keyboard Shortcuts**: Power user features
- **Real-time Notifications**: Price alerts and position updates
- **Multi-asset Support**: Extended asset selection
- **Order Types**: Limit orders, stop losses, take profits

### Technical Improvements

- **WebSocket Integration**: Real-time data streaming
- **Service Worker**: Offline functionality
- **Unit Tests**: Comprehensive test coverage
- **Performance Monitoring**: Real user metrics
- **Accessibility**: WCAG 2.1 compliance

## 📄 License

This project is created for demonstration purposes as part of a frontend developer screening task.

## 🤝 Contributing

This is a demonstration project, but suggestions and improvements are welcome!

---

**Built with ❤️ using React, TypeScript, and modern web technologies.**
