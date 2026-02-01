import { 
  PRIORITY_TIERS, 
  ORDER_TYPES, 
  PRICE_TIER_MULTIPLIERS, 
  ALLOCATION_STATUS,
  WILDCARDS,
  type OrderRow,
  type InventoryItem,
  type Customer
} from '@/lib/types'

// Auto-assignment algorithm implementation
export class AutoAssignmentEngine {
  private inventory: InventoryItem[]
  private orders: OrderRow[]
  private customers: Customer[]

  constructor(inventory: InventoryItem[], orders: OrderRow[], customers: Customer[]) {
    this.inventory = inventory
    this.orders = orders
    this.customers = customers
  }

  // Main assignment function
  public assignOrders(): OrderRow[] {
    // Sort orders by priority (highest first)
    const sortedOrders = [...this.orders].sort((a, b) => {
      return this.getPriorityValue(a.type) - this.getPriorityValue(b.type)
    })

    const updatedOrders = [...sortedOrders]
    
    for (const order of updatedOrders) {
      if (order.status !== ALLOCATION_STATUS.UNFILLED) continue
      
      const assignmentResult = this.assignSingleOrder(order)
      Object.assign(order, assignmentResult)
    }

    return updatedOrders
  }

  // Assign a single order
  private assignSingleOrder(order: OrderRow): Partial<OrderRow> {
    const customer = this.customers.find(c => c.id === order.customerId)
    if (!customer) {
      return { status: ALLOCATION_STATUS.ERROR, remark: 'Customer not found' }
    }

    // Check credit limit
    const potentialTotal = customer.currentCreditUsed + (order.requestedQty * order.finalPricePerUnit)
    if (potentialTotal > customer.creditLimit) {
      return { status: ALLOCATION_STATUS.ERROR, remark: 'Credit limit exceeded' }
    }

    // Find best inventory match
    const bestMatch = this.findBestInventoryMatch(order)
    
    if (!bestMatch) {
      return { status: ALLOCATION_STATUS.ERROR, remark: 'No suitable inventory found' }
    }

    // Apply wildcard optimization
    const optimizedMatch = this.applyWildcardOptimization(order, bestMatch)

    // Calculate allocation
    const allocatedQty = Math.min(order.requestedQty, optimizedMatch.quantityAvailable)
    const isFullAllocation = allocatedQty === order.requestedQty
    const isPartialAllocation = allocatedQty > 0 && allocatedQty < order.requestedQty

    return {
      allocatedQty,
      allocatedWarehouseId: optimizedMatch.warehouseId,
      allocatedSupplierId: optimizedMatch.supplierId,
      status: isFullAllocation 
        ? ALLOCATION_STATUS.FULL 
        : isPartialAllocation 
          ? ALLOCATION_STATUS.PARTIAL 
          : ALLOCATION_STATUS.UNFILLED,
      remark: this.generateRemark(isFullAllocation, isPartialAllocation, optimizedMatch)
    }
  }

  // Find best inventory match for an order
  private findBestInventoryMatch(order: OrderRow): InventoryItem | null {
    // Filter inventory by item type
    const itemInventory = this.inventory.filter(item => item.itemId === order.itemId)
    
    if (itemInventory.length === 0) {
      return null
    }

    // If specific warehouse/supplier requested, try to match
    if (order.requestedWarehouseId !== WILDCARDS.WAREHOUSE && 
        order.requestedSupplierId !== WILDCARDS.SUPPLIER) {
      const specificMatch = itemInventory.find(item => 
        item.warehouseId === order.requestedWarehouseId && 
        item.supplierId === order.requestedSupplierId
      )
      if (specificMatch && specificMatch.quantityAvailable > 0) {
        return specificMatch
      }
    }

    // Find inventory with highest available quantity
    return itemInventory
      .filter(item => item.quantityAvailable > 0)
      .sort((a, b) => b.quantityAvailable - a.quantityAvailable)[0] || null
  }

  // Apply wildcard optimization to preserve small inventory for specific requests
  private applyWildcardOptimization(order: OrderRow, match: InventoryItem): InventoryItem {
    // If this is a wildcard order, prefer larger inventory sources
    if (order.requestedWarehouseId === WILDCARDS.WAREHOUSE || 
        order.requestedSupplierId === WILDCARDS.SUPPLIER) {
      
      const sameItemInventory = this.inventory.filter(item => 
        item.itemId === order.itemId && item.quantityAvailable > 0
      )
      
      // Prefer inventory with higher quantities to preserve smaller stocks
      const largerInventory = sameItemInventory
        .filter(item => item.quantityAvailable >= match.quantityAvailable)
        .sort((a, b) => b.quantityAvailable - a.quantityAvailable)[0]
      
      return largerInventory || match
    }
    
    return match
  }

  // Generate remark based on allocation result
  private generateRemark(isFull: boolean, isPartial: boolean, match: InventoryItem): string {
    if (isFull) {
      return `Fully allocated from ${match.warehouseId} (${match.supplierId})`
    } else if (isPartial) {
      return `Partially allocated from ${match.warehouseId} (${match.supplierId}) - insufficient stock`
    }
    return 'Unable to allocate - no available inventory'
  }

  // Get priority value for sorting
  private getPriorityValue(type: string): number {
    switch (type) {
      case ORDER_TYPES.EMERGENCY: return PRIORITY_TIERS.EMERGENCY
      case ORDER_TYPES.CLAIM: return PRIORITY_TIERS.CLAIM
      case ORDER_TYPES.OVERDUE: return PRIORITY_TIERS.OVERDUE
      case ORDER_TYPES.DAILY: return PRIORITY_TIERS.DAILY
      default: return PRIORITY_TIERS.DAILY
    }
  }

  // Calculate profit/loss for an order
  public calculateProfitLoss(order: OrderRow): { 
    revenue: number; 
    cost: number; 
    profit: number; 
    margin: number 
  } {
    const revenue = order.totalPrice
    const cost = order.allocatedQty * order.finalPricePerUnit
    const profit = revenue - cost
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0

    return { revenue, cost, profit, margin }
  }

  // Get inventory utilization report
  public getInventoryUtilization(): {
    warehouseId: string;
    supplierId: string;
    itemId: string;
    totalAvailable: number;
    allocated: number;
    utilization: number;
  }[] {
    return this.inventory.map(item => {
      const allocated = this.orders
        .filter(order => 
          order.allocatedWarehouseId === item.warehouseId && 
          order.allocatedSupplierId === item.supplierId &&
          order.itemId === item.itemId
        )
        .reduce((sum, order) => sum + order.allocatedQty, 0)
      
      const utilization = item.quantityAvailable > 0 
        ? (allocated / (item.quantityAvailable + allocated)) * 100 
        : 0

      return {
        warehouseId: item.warehouseId,
        supplierId: item.supplierId,
        itemId: item.itemId,
        totalAvailable: item.quantityAvailable,
        allocated,
        utilization
      }
    })
  }
}