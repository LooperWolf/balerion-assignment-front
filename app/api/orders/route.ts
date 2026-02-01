import { NextResponse } from 'next/server'
import { MockDataService } from '@/lib/mock-data-service'
import { AutoAssignmentEngine } from '@/lib/auto-assignment'

// Custom assignment engine that logs actions
class LoggingAutoAssignmentEngine extends AutoAssignmentEngine {
  private logEntries: any[] = []

  constructor(inventory: any[], orders: any[], customers: any[]) {
    super(inventory, orders, customers)
  }

  // Override the assignOrders method to add logging
  public assignOrders(): any[] {
    // Sort orders by priority (highest first)
    const sortedOrders = [...this.orders].sort((a, b) => {
      return this.getPriorityValue(a.type) - this.getPriorityValue(b.type)
    })

    const updatedOrders = [...sortedOrders]
    
    for (const order of updatedOrders) {
      if (order.status !== 'UNFILLED') continue
      
      this.logEntry('INFO', `Starting assignment for order ${order.subOrderId}`, {
        orderId: order.subOrderId,
        type: order.type,
        requestedQty: order.requestedQty,
        priority: this.getPriorityValue(order.type)
      })
      
      const assignmentResult = this.assignSingleOrderWithLogging(order)
      Object.assign(order, assignmentResult)
    }

    return updatedOrders
  }

  // Enhanced assignment with logging
  private assignSingleOrderWithLogging(order: any): any {
    const customer = this.customers.find((c: any) => c.id === order.customerId)
    if (!customer) {
      this.logEntry('ERROR', `Customer not found for order ${order.subOrderId}`, {
        customerId: order.customerId
      })
      return { status: 'ERROR', remark: 'Customer not found' }
    }

    // Check credit limit
    const potentialTotal = customer.currentCreditUsed + (order.requestedQty * order.finalPricePerUnit)
    if (potentialTotal > customer.creditLimit) {
      this.logEntry('WARNING', `Credit limit exceeded for customer ${customer.name}`, {
        customerId: customer.id,
        creditLimit: customer.creditLimit,
        currentCreditUsed: customer.currentCreditUsed,
        potentialTotal
      })
      return { status: 'ERROR', remark: 'Credit limit exceeded' }
    }

    // Find best inventory match
    const bestMatch = this.findBestInventoryMatch(order)
    
    if (!bestMatch) {
      this.logEntry('ERROR', `No suitable inventory found for order ${order.subOrderId}`, {
        itemId: order.itemId,
        requestedQty: order.requestedQty
      })
      return { status: 'ERROR', remark: 'No suitable inventory found' }
    }

    this.logEntry('INFO', `Found inventory match for order ${order.subOrderId}`, {
      warehouseId: bestMatch.warehouseId,
      supplierId: bestMatch.supplierId,
      availableQty: bestMatch.quantityAvailable,
      itemId: bestMatch.itemId
    })

    // Apply wildcard optimization
    const optimizedMatch = this.applyWildcardOptimization(order, bestMatch)

    this.logEntry('INFO', `Applied wildcard optimization for order ${order.subOrderId}`, {
      originalMatch: bestMatch,
      optimizedMatch
    })

    // Calculate allocation
    const allocatedQty = Math.min(order.requestedQty, optimizedMatch.quantityAvailable)
    const isFullAllocation = allocatedQty === order.requestedQty
    const isPartialAllocation = allocatedQty > 0 && allocatedQty < order.requestedQty

    this.logEntry('SUCCESS', `Allocation completed for order ${order.subOrderId}`, {
      allocatedQty,
      requestedQty: order.requestedQty,
      isFullAllocation,
      isPartialAllocation,
      allocatedWarehouseId: optimizedMatch.warehouseId,
      allocatedSupplierId: optimizedMatch.supplierId
    })

    return {
      allocatedQty,
      allocatedWarehouseId: optimizedMatch.warehouseId,
      allocatedSupplierId: optimizedMatch.supplierId,
      status: isFullAllocation 
        ? 'FULL' 
        : isPartialAllocation 
          ? 'PARTIAL' 
          : 'UNFILLED',
      remark: this.generateRemark(isFullAllocation, isPartialAllocation, optimizedMatch)
    }
  }

  private logEntry(level: string, message: string, details: any) {
    this.logEntries.push({
      timestamp: new Date().toISOString(),
      action: level,
      message,
      details
    })
  }

  public getLog(): any[] {
    return this.logEntries
  }
}

// GET /api/orders - Get all orders
export async function GET() {
  try {
    // Get orders data using the MockDataService
    const orders = await MockDataService.getOrders()
    
    // Convert the raw orders to the expected format
    const orderRows = await MockDataService.getOrderRowsFromRaw(orders)
    return NextResponse.json(orderRows)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

// POST /api/orders/assign - Run auto-assignment
export async function POST(request: Request) {
  try {
    const { runAssignment = false, includeLog = false } = await request.json()
    
    if (!runAssignment) {
      return NextResponse.json({ message: 'No assignment requested' })
    }

    // Get required data
    const [inventory, orders, customers] = await Promise.all([
      MockDataService.getInventory(),
      MockDataService.getOrderRows(),
      MockDataService.getCustomers()
    ])

    // Run auto-assignment with logging
    const engine = new LoggingAutoAssignmentEngine(inventory, orders, customers)
    const assignedOrders = engine.assignOrders()

    // Calculate P/L for each order
    const ordersWithPL = assignedOrders.map(order => {
      const pl = engine.calculateProfitLoss(order)
      return {
        ...order,
        profitLoss: pl
      }
    })

    const response = {
      orders: ordersWithPL,
      inventoryUtilization: engine.getInventoryUtilization(),
      summary: {
        totalOrders: ordersWithPL.length,
        fullyAllocated: ordersWithPL.filter(o => o.status === 'FULL').length,
        partiallyAllocated: ordersWithPL.filter(o => o.status === 'PARTIAL').length,
        unallocated: ordersWithPL.filter(o => o.status === 'UNFILLED' || o.status === 'ERROR').length
      }
    }

    if (includeLog) {
      Object.assign(response, { log: engine.getLog() })
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Assignment error:', error)
    return NextResponse.json(
      { error: 'Failed to run assignment' },
      { status: 500 }
    )
  }
}