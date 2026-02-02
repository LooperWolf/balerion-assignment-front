# Salmon Supply Dashboard

A comprehensive inventory and order management system for salmon suppliers, built with Next.js 15, TypeScript, and Tailwind CSS. This application provides real-time tracking of salmon inventory, automated order allocation, and detailed analytics.

## 🚀 Live Demo

The application is deployed on Vercel: [https://your-project-name.vercel.app](https://your-project-name.vercel.app)

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [File Structure](#file-structure)
- [Getting Started](#getting-started)
- [Development](#development)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Business Logic](#business-logic)

## ✨ Features

### 🐟 Supply Management
- Real-time inventory tracking across multiple warehouses and suppliers
- Supply relocation functionality between warehouses
- Inventory utilization metrics and visualizations
- Quality grade tracking

### 📋 Order Management
- Priority-based order allocation (EMERGENCY, CLAIM, OVERDUE, DAILY)
- Auto-assignment algorithm with wildcard optimization
- Manual allocation and reallocation capabilities
- Real-time profit/loss calculation for each order
- Order status tracking (FULL, PARTIAL, UNFILLED, ERROR)

### 📊 Analytics Dashboard
- Key performance metrics and summaries
- Supply and sales trends visualization
- Top customer analysis
- Inventory value and utilization reports
- Interactive charts using Recharts

### 🚀 Auto-Assignment Algorithm
- **Priority Tiers**: Orders processed by priority (Emergency = 1, Claim = 2, Overdue = 3, Daily = 4)
- **Wildcard Optimization**: Automatically optimizes supply allocation to preserve small inventory for specific requests
- **Credit Management**: Prevents over-allocation beyond customer credit limits
- **Real-time P/L Calculation**: Shows revenue, cost, profit, and margin for each order

## 🏗️ Architecture

### Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: Custom components with Tailwind
- **Charts**: [Recharts](https://recharts.org/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Deployment**: [Vercel](https://vercel.com/)

### Architectural Patterns

#### 1. Next.js App Router Architecture
The application uses Next.js 15's App Router with the following structure:
- **Route Groups**: Each major feature (orders, supply, analytics) has its own route
- **Server Components**: Default server-side rendering for better performance
- **Client Components**: Interactive components marked with `'use client'`

#### 2. Component Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                      Page (Route)                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    View Component                    │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │   │
│  │  │  Dialogs    │  │   Tables    │  │   Cards     │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘ │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

#### 3. State Management
- **Local State**: React `useState` for component-level state
- **Server State**: Direct API calls with fetch/axios
- **Shared State**: Props drilling for dialog components

#### 4. Data Flow
```
User Action → View Component → API Service → Next.js API Route → Mock Data
     ↑                                                              ↓
     └───────────────── UI Update ←── Response ─────────────────────┘
```

## 📁 File Structure

```
frontend/salmon-dashboard/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes (proxy to mock data)
│   │   ├── analytics/
│   │   ├── inventory/
│   │   ├── orders/
│   │   └── supply/
│   ├── orders/                   # Orders Route
│   │   ├── page.tsx              # Orders Page
│   │   └── OrdersView.tsx        # Orders View Component
│   ├── supply/                   # Supply Route
│   │   ├── page.tsx              # Supply Page
│   │   └── SupplyView.tsx        # Supply View Component
│   ├── analytics/                # Analytics Route
│   │   ├── page.tsx              # Analytics Page
│   │   └── AnalyticsView.tsx     # Analytics View Component
│   ├── globals.css               # Global Styles
│   ├── layout.tsx                # Root Layout
│   └── page.tsx                  # Home Page (redirects)
├── components/                   # Reusable Components
│   ├── dialogs/                  # Dialog Components
│   │   ├── index.ts              # Barrel Export
│   │   ├── AssignmentLogDialog.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── ManualAllocationDialog.tsx
│   │   └── ManualReallocationDialog.tsx
│   ├── DashboardLayout.tsx       # Main Layout with Navigation
│   └── SupplyRelocation.tsx      # Supply Relocation Component
├── lib/                          # Utilities & Types
│   ├── auto-assignment.ts        # Auto-assignment Algorithm
│   ├── mock-data-service.ts      # Mock Data Service
│   └── types.ts                  # TypeScript Interfaces
├── utils/                        # Helper Functions
│   ├── apiService.ts             # API Service
│   └── constants.ts              # API Endpoints
├── public/                       # Static Assets
│   └── mockData/                 # JSON Mock Data
│       ├── analytics.json
│       ├── orders.json
│       ├── suppliers.json
│       └── supply.json
├── next.config.js                # Next.js Configuration
├── tailwind.config.ts            # Tailwind Configuration
├── tsconfig.json                 # TypeScript Configuration
└── package.json                  # Dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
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

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 💻 Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build production bundle |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

### Environment Variables

Create a `.env.local` file for local environment variables:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Optional: Analytics
NEXT_PUBLIC_ANALYTICS_ID=your-analytics-id
```

### Key Components

#### OrdersView
Main order management interface with:
- Order listing table
- Auto-assignment functionality
- Manual allocation/reallocation dialogs
- Summary statistics

#### SupplyView
Inventory management interface with:
- Inventory listing by warehouse/supplier
- Summary cards
- Utilization tracking

#### AnalyticsView
Analytics dashboard with:
- Key metrics cards
- Interactive charts (Recharts)
- Trend analysis
- Top customers table

#### Dialog System
Located in `components/dialogs/`:
- **ConfirmDialog**: Confirmation prompts
- **ManualAllocationDialog**: Assign new inventory to orders
- **ManualReallocationDialog**: Move allocations between orders
- **AssignmentLogDialog**: View auto-assignment results

### API Integration

The app uses a service layer pattern:

```typescript
// utils/apiService.ts
export const ApiService = {
  getOrders: (): Promise<OrderRow[]> => apiClient.get('/api/orders'),
  getInventory: (): Promise<InventoryItem[]> => apiClient.get('/api/inventory'),
  runAutoAssignment: (): Promise<any> => apiClient.post('/api/orders', { runAssignment: true }),
  // ...
}
```

## 🌐 Deployment

### Vercel Deployment

This project is optimized for Vercel deployment:

1. Push to GitHub:
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. Connect to Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`

3. Environment Variables (if needed):
   - Add in Vercel Dashboard → Project Settings → Environment Variables

4. Deploy:
   - Vercel automatically deploys on push to main branch
   - Preview deployments for pull requests

### Build Configuration

The `next.config.js` is configured for static export if needed:

```javascript
const nextConfig = {
  output: 'export', // Optional: for static export
  distDir: 'dist',
}
```

## 📚 API Documentation

### Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/orders` | GET | Get all orders |
| `/api/orders` | POST | Run auto-assignment |
| `/api/inventory` | GET | Get inventory data |
| `/api/supply` | GET | Get supply data |
| `/api/supply` | POST | Relocate supply |
| `/api/analytics` | GET | Get analytics data |

### Data Models

#### OrderRow
```typescript
interface OrderRow {
  orderId: string
  subOrderId: string
  itemId: string
  customerId: string
  type: 'DAILY' | 'EMERGENCY' | 'CLAIM' | 'OVERDUE'
  requestedQty: number
  requestedWarehouseId: string
  requestedSupplierId: string
  allocatedQty: number
  allocatedWarehouseId: string
  allocatedSupplierId: string
  finalPricePerUnit: number
  totalPrice: number
  status: 'FULL' | 'PARTIAL' | 'UNFILLED' | 'ERROR'
}
```

#### InventoryItem
```typescript
interface InventoryItem {
  itemId: string
  warehouseId: string
  supplierId: string
  quantityAvailable: number
  basePrice: number
}
```

## 🧮 Business Logic

### Priority Tiers
1. **EMERGENCY** - Highest priority (125% price)
2. **CLAIM** - Free replacement (0% price)
3. **OVERDUE** - Standard price
4. **DAILY** - Lowest priority (Standard price)

### Allocation Status
- **FULL** - Order 100% allocated
- **PARTIAL** - Order 1-99% allocated
- **UNFILLED** - Order 0% allocated
- **ERROR** - Credit limit exceeded or no stock

### Wildcards
- `WH-000` - Any warehouse (auto-optimized)
- `SP-000` - Any supplier (auto-optimized)

### Auto-Assignment Algorithm
1. Sort orders by priority tier
2. For each order, find best inventory match
3. Apply wildcard optimization (prefer larger inventory)
4. Check customer credit limits
5. Allocate and update inventory
6. Calculate profit/loss for each allocation

## 🎨 Styling Guide

### Tailwind Classes
- **Colors**: Use semantic colors (blue for info, green for success, red for error, yellow for warning)
- **Spacing**: Consistent 4px grid (1 = 4px, 2 = 8px, etc.)
- **Typography**: Use font-medium for labels, font-bold for values
- **Borders**: border-gray-200 for containers, rounded-lg for cards

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px)
- Tables scroll horizontally on mobile

## 🔧 Troubleshooting

### Common Issues

1. **Build fails on Vercel**
   - Check Node.js version (18+)
   - Verify all dependencies in package.json

2. **API routes 404**
   - Ensure files are in `app/api/` directory
   - Check file naming (route.ts or page.ts)

3. **Charts not rendering**
   - Check container has defined width/height
   - Verify Recharts is installed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Tailwind CSS for the utility-first CSS
- Vercel for seamless deployment
