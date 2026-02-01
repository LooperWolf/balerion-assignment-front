# Salmon Supply Dashboard

A comprehensive inventory and order management system for salmon suppliers, built with Next.js, TypeScript, and Tailwind CSS.

## Features

### 🐟 Supply Management
- Real-time inventory tracking across multiple warehouses and suppliers
- Supply relocation functionality between warehouses
- Inventory utilization metrics and visualizations
- Quality grade tracking (A+, A, B)

### 📋 Order Management
- Priority-based order allocation (EMERGENCY, CLAIM, OVERDUE, DAILY)
- Auto-assignment algorithm with wildcard optimization
- Real-time profit/loss calculation for each order
- Order status tracking (FULL, PARTIAL, UNFILLED, ERROR)

### 📊 Analytics Dashboard
- Key performance metrics and summaries
- Supply and sales trends visualization
- Top customer analysis
- Inventory value and utilization reports

### 🚀 Auto-Assignment Algorithm
- **Priority Tiers**: Orders are processed by priority (Emergency = 1, Claim = 2, Overdue = 3, Daily = 4)
- **Wildcard Optimization**: Automatically optimizes supply allocation to preserve small inventory for specific requests
- **Credit Management**: Prevents over-allocation beyond customer credit limits
- **Real-time P/L Calculation**: Shows revenue, cost, profit, and margin for each order

## Technology Stack

- **Frontend**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **API**: Next.js API Routes (proxy pattern)
- **Data**: Mock JSON data based on frontend-notes.md specifications

## Getting Started

1. Navigate to the frontend directory:
```bash
cd frontend/salmon-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Key Components

- **DashboardLayout.tsx**: Main application layout with navigation
- **SupplyView.tsx**: Supply management interface with relocation capabilities
- **OrdersView.tsx**: Order management with auto-assignment and P/L tracking
- **AnalyticsView.tsx**: Data visualization and metrics dashboard
- **SupplyRelocation.tsx**: Specialized component for inventory movement

## API Endpoints

- `GET /api/supply` - Retrieve supply inventory data
- `POST /api/supply` - Relocate supply between warehouses
- `GET /api/orders` - Retrieve order data
- `POST /api/orders` - Run auto-assignment algorithm
- `GET /api/inventory` - Retrieve detailed inventory items
- `GET /api/analytics` - Retrieve analytics and metrics

## Data Model

Based on frontend-notes.md specifications:
- **Priority Tiers**: EMERGENCY (1), CLAIM (2), OVERDUE (3), DAILY (4)
- **Allocation Status**: FULL, PARTIAL, UNFILLED, ERROR
- **Wildcards**: WH-000 (warehouse), SP-000 (supplier) for flexible allocation
- **Price Multipliers**: Emergency (125%), Claim (0%), Overdue/Daily (100%)

## Business Logic

The auto-assignment algorithm ensures:
1. High-priority orders are fulfilled first
2. Credit limits are never exceeded
3. Wildcard orders use optimal inventory sources
4. Small inventory stocks are preserved for specific requests
5. Profit/loss is calculated in real-time for better decision making

## Testing

Run the production build to test:
```bash
npm run build
npm start
```

The application includes error handling, loading states, and responsive design for all major components.