// Types based on frontend-notes.md and mock data structure

export interface Customer {
  id: string
  name: string
  creditLimit: number
  currentCreditUsed: number
}

export interface InventoryItem {
  itemId: string
  warehouseId: string
  supplierId: string
  quantityAvailable: number
  basePrice: number
}

export interface OrderRow {
  orderId: string
  subOrderId: string
  itemId: string
  customerId: string
  createDate: string
  type: OrderType
  requestedQty: number
  requestedWarehouseId: string
  requestedSupplierId: string
  allocatedQty: number
  allocatedWarehouseId: string
  allocatedSupplierId: string
  finalPricePerUnit: number
  totalPrice: number
  status: AllocationStatus
  remark?: string
}

export interface Supply {
  id: number
  name: string
  origin: string
  weight_kg: number
  price_per_kg: number
  date_received: string
  supplier: string
  batch_number: string
  quality_grade: string
  storage_location: string
}

export interface Order {
  id: number
  customer_name: string
  order_date: string
  delivery_date: string
  items: OrderItem[]
  status: OrderStatus
  priority: Priority
  special_requirements: string
}

export interface OrderItem {
  product_name: string
  quantity_kg: number
  unit_price: number
  total_price: number
}

export interface Supplier {
  id: number
  name: string
  country: string
  contact_person: string
  email: string
  phone: string
  rating: number
  last_delivery_date: string
  products_supplied: string[]
}

export interface AnalyticsData {
  inventory_summary: {
    total_products: number
    total_inventory_kg: number
    total_value_thb: number
    available_for_sale_kg: number
    reserved_for_orders_kg: number
  }
  order_summary: {
    pending_orders: number
    processing_orders: number
    delivered_orders_today: number
    total_pending_value_thb: number
    weekly_orders_count: number
  }
  supply_trends: {
    date: string
    supplied_kg: number
    value_thb: number
  }[]
  sales_trends: {
    date: string
    sold_kg: number
    revenue_thb: number
  }[]
  top_customers: {
    name: string
    total_orders: number
    total_spent_thb: number
    last_order_date: string
  }[]
}

// Enums from frontend-notes.md
export const PRIORITY_TIERS = {
  EMERGENCY: 1,
  CLAIM: 2,
  OVERDUE: 3,
  DAILY: 4,
} as const

export const ORDER_TYPES = {
  DAILY: 'DAILY',
  EMERGENCY: 'EMERGENCY',
  CLAIM: 'CLAIM',
  OVERDUE: 'OVERDUE',
} as const

export const PRICE_TIER_MULTIPLIERS = {
  [ORDER_TYPES.EMERGENCY]: 1.25,
  [ORDER_TYPES.CLAIM]: 0.00,
  [ORDER_TYPES.OVERDUE]: 1.00,
  [ORDER_TYPES.DAILY]: 1.00,
}

export const ALLOCATION_STATUS = {
  FULL: 'FULL',
  PARTIAL: 'PARTIAL',
  UNFILLED: 'UNFILLED',
  ERROR: 'ERROR',
} as const

export const WILDCARDS = {
  WAREHOUSE: 'WH-000',
  SUPPLIER: 'SP-000',
}

// Type definitions
export type PriorityTier = typeof PRIORITY_TIERS[keyof typeof PRIORITY_TIERS]
export type OrderType = keyof typeof ORDER_TYPES
export type AllocationStatus = keyof typeof ALLOCATION_STATUS
export type OrderStatus = 'pending' | 'processing' | 'delivered' | 'confirmed'
export type Priority = 'high' | 'medium' | 'low'

// Dialog Props Interfaces

export interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  onCancel: () => void
  onConfirm: () => void
}

export interface AssignmentLogEntry {
  timestamp: string
  orderId: string
  message: string
  action: string
  details: any
}

export interface AssignmentLogDialogProps {
  isOpen: boolean
  assignmentResult: any
  assignmentLog: AssignmentLogEntry[]
  onCancel: () => void
  onApprove: () => void
  onUpdateAllocation: (index: number, newQuantity: number) => void
  onOpenManualAllocation: (order: any, index: number) => void
}

export interface ManualReallocationDialogProps {
  isOpen: boolean
  selectedOrder: OrderRow | null
  reallocSource: 'warehouse' | 'order'
  reallocSourceId: string
  reallocQuantity: number
  orders: OrderRow[]
  warehouseInventory: Record<string, number>
  onSourceTypeChange: (source: 'warehouse' | 'order') => void
  onSourceIdChange: (sourceId: string) => void
  onQuantityChange: (quantity: number) => void
  onCancel: () => void
  onReallocate: () => void
}

export interface SupplyRelocationProps {
  inventory: InventoryItem[]
  onRelocate: (from: string, to: string, itemId: string, quantity: number) => Promise<void>
}

export interface OrderWithStatus {
  subOrderId: string
  itemId: string
  allocatedQty: number
  requestedQty: number
  status: AllocationStatus
}

export interface ManualAllocationDialogProps {
  isOpen: boolean
  selectedOrder: OrderWithStatus | null
  selectedAssignmentOrder: any
  manualAllocWarehouse: string
  manualAllocSupplier: string
  manualAllocQuantity: number
  inventory: InventoryItem[]
  onWarehouseChange: (warehouse: string) => void
  onSupplierChange: (supplier: string) => void
  onQuantityChange: (quantity: number) => void
  onCancel: () => void
  onAllocate: () => void
}

export interface OrderWithPL extends OrderRow {
  profitLoss?: {
    revenue: number
    cost: number
    profit: number
    margin: number
  }
}