import { 
  Supply, 
  Order, 
  Supplier, 
  AnalyticsData, 
  OrderRow, 
  InventoryItem, 
  Customer 
} from '@/lib/types'
import { ApiService } from '@/utils/apiService'
import fs from 'fs/promises'
import path from 'path'

// Mock data service to simulate API calls
export class MockDataService {
  // Get supply data
  static async getSupply(): Promise<Supply[]> {
    try {
      // Check if we're in a server environment and use fs directly
      if (typeof window === 'undefined') {
        // Server-side: read file directly
        const filePath = path.join(process.cwd(), 'public', 'mockData', 'supply.json')
        const fileContents = await fs.readFile(filePath, 'utf8')
        return JSON.parse(fileContents)
      } else {
        // Client-side: use API service
        return await ApiService.getMockSupply()
      }
    } catch (error) {
      console.error('Failed to fetch supply data:', error)
      return []
    }
  }

  // Get orders data
  static async getOrders(): Promise<Order[]> {
    try {
      // Check if we're in a server environment and use fs directly
      if (typeof window === 'undefined') {
        // Server-side: read file directly
        const filePath = path.join(process.cwd(), 'public', 'mockData', 'orders.json')
        const fileContents = await fs.readFile(filePath, 'utf8')
        return JSON.parse(fileContents)
      } else {
        // Client-side: use API service
        return await ApiService.getMockOrders()
      }
    } catch (error) {
      console.error('Failed to fetch orders data:', error)
      return []
    }
  }

  // Get suppliers data
  static async getSuppliers(): Promise<Supplier[]> {
    try {
      // Check if we're in a server environment and use fs directly
      if (typeof window === 'undefined') {
        // Server-side: read file directly
        const filePath = path.join(process.cwd(), 'public', 'mockData', 'suppliers.json')
        const fileContents = await fs.readFile(filePath, 'utf8')
        return JSON.parse(fileContents)
      } else {
        // Client-side: use API service
        return await ApiService.getMockSuppliers()
      }
    } catch (error) {
      console.error('Failed to fetch suppliers data:', error)
      return []
    }
  }

  // Get analytics data
  static async getAnalytics(): Promise<AnalyticsData> {
    try {
      // Check if we're in a server environment and use fs directly
      if (typeof window === 'undefined') {
        // Server-side: read file directly
        const filePath = path.join(process.cwd(), 'public', 'mockData', 'analytics.json')
        const fileContents = await fs.readFile(filePath, 'utf8')
        return JSON.parse(fileContents)
      } else {
        // Client-side: use API service
        return await ApiService.getMockAnalytics()
      }
    } catch (error) {
      console.error('Failed to fetch analytics data:', error)
      return {} as AnalyticsData
    }
  }

  // Get order rows (based on frontend-notes.md structure)
  static async getOrderRows(): Promise<OrderRow[]> {
    // Generate order rows from mock data
    const orders = await this.getOrders()
    const customers: Customer[] = [
      { id: 'CT-0001', name: 'Ocean Restaurant', creditLimit: 50000, currentCreditUsed: 12000 },
      { id: 'CT-0002', name: 'Fresh Catch Market', creditLimit: 100000, currentCreditUsed: 25000 },
      { id: 'CT-0003', name: 'Gourmet Deli', creditLimit: 30000, currentCreditUsed: 15000 },
      { id: 'CT-0004', name: 'Sushi Palace', creditLimit: 75000, currentCreditUsed: 30000 },
      { id: 'CT-0005', name: 'Fine Foods Wholesale', creditLimit: 100000, currentCreditUsed: 40000 }
    ]

    return orders.flatMap(order => {
      return order.items.map((item, index) => {
        const customer = customers.find(c => c.name === order.customer_name) || customers[0]
        const itemId = this.getItemIdByName(item.product_name)
        
        return {
          orderId: `ORDER-${order.id}`,
          subOrderId: `ORDER-${order.id}-${String(index + 1).padStart(3, '0')}`,
          itemId,
          customerId: customer.id,
          createDate: order.order_date,
          type: this.getOrderTypeByPriority(order.priority),
          requestedQty: item.quantity_kg,
          requestedWarehouseId: 'WH-000', // Wildcard for flexibility
          requestedSupplierId: 'SP-000',  // Wildcard for flexibility
          allocatedQty: 0,
          allocatedWarehouseId: '',
          allocatedSupplierId: '',
          finalPricePerUnit: item.unit_price,
          totalPrice: item.total_price,
          status: 'UNFILLED',
          remark: order.special_requirements
        } as OrderRow
      })
    })
  }

  // Get inventory items (based on frontend-notes.md structure)
  static async getInventory(): Promise<InventoryItem[]> {
    const supply = await this.getSupply()
    
    return supply.map(s => ({
      itemId: this.getItemIdByName(s.name),
      warehouseId: this.getWarehouseIdByLocation(s.storage_location),
      supplierId: this.getSupplierIdByName(s.supplier),
      quantityAvailable: s.weight_kg,
      basePrice: s.price_per_kg
    }))
  }

  // Get customers
  static async getCustomers(): Promise<Customer[]> {
    const orders = await this.getOrders()
    const uniqueCustomers = [...new Set(orders.map(o => o.customer_name))]
    
    return uniqueCustomers.map((name, index) => ({
      id: `CT-000${index + 1}`,
      name,
      creditLimit: 50000 + (index * 25000),
      currentCreditUsed: 10000 + (index * 5000)
    }))
  }

  // Helper methods
  private static getItemIdByName(name: string): string {
    const itemMap: Record<string, string> = {
      'Atlantic Salmon': 'Item-1',
      'Pacific Salmon': 'Item-2',
      'Chinook Salmon': 'Item-3',
      'Coho Salmon': 'Item-4',
      'Sockeye Salmon': 'Item-5'
    }
    return itemMap[name] || 'Item-1'
  }

  private static getWarehouseIdByLocation(location: string): string {
    const warehouseMap: Record<string, string> = {
      'Cold Room A-1': 'WH-001',
      'Cold Room A-2': 'WH-001',
      'Cold Room B-2': 'WH-002',
      'Cold Room B-3': 'WH-002',
      'Cold Room C-1': 'WH-003'
    }
    return warehouseMap[location] || 'WH-001'
  }

  private static getSupplierIdByName(name: string): string {
    const supplierMap: Record<string, string> = {
      'Nordic Seafoods AS': 'SP-001',
      'Vancouver Fish Co.': 'SP-002',
      'Alaskan Premium Seafoods': 'SP-003',
      'Scottish Salmon Ltd': 'SP-004',
      'Pacific Northwest Seafood': 'SP-005'
    }
    return supplierMap[name] || 'SP-001'
  }

  private static getOrderTypeByPriority(priority: string): any {
    const typeMap: Record<string, any> = {
      'high': 'EMERGENCY',
      'medium': 'DAILY',
      'low': 'DAILY'
    }
    return typeMap[priority] || 'DAILY'
  }

  // Update order allocation
  static async updateOrderAllocation(orderId: string, allocation: Partial<OrderRow>): Promise<OrderRow> {
    // In a real app, this would make an API call
    // For mock purposes, we'll simulate the update
    const orders = await this.getOrderRows()
    const order = orders.find(o => o.subOrderId === orderId)
    
    if (order) {
      return { ...order, ...allocation }
    }
    
    throw new Error('Order not found')
  }

  // Relocate supply between warehouses
  static async relocateSupply(
    itemId: string, 
    fromWarehouse: string, 
    toWarehouse: string, 
    quantity: number
  ): Promise<boolean> {
    // In a real app, this would make an API call to update inventory
    // For mock purposes, return success
    console.log(`Relocating ${quantity}kg of ${itemId} from ${fromWarehouse} to ${toWarehouse}`)
    return true
  }

  // Get order rows from raw data
  static async getOrderRowsFromRaw(rawOrders: any[]): Promise<OrderRow[]> {
    const customers: Customer[] = [
      { id: 'CT-0001', name: 'Ocean Restaurant', creditLimit: 50000, currentCreditUsed: 12000 },
      { id: 'CT-0002', name: 'Fresh Catch Market', creditLimit: 100000, currentCreditUsed: 25000 },
      { id: 'CT-0003', name: 'Gourmet Deli', creditLimit: 30000, currentCreditUsed: 15000 },
      { id: 'CT-0004', name: 'Sushi Palace', creditLimit: 75000, currentCreditUsed: 30000 },
      { id: 'CT-0005', name: 'Fine Foods Wholesale', creditLimit: 100000, currentCreditUsed: 40000 }
    ]

    return rawOrders.flatMap((order: any) => {
      return order.items.map((item: any, index: number) => {
        const customer = customers.find(c => c.name === order.customer_name) || customers[0]
        const itemId = this.getItemIdByName(item.product_name)
        
        return {
          orderId: `ORDER-${order.id}`,
          subOrderId: `ORDER-${order.id}-${String(index + 1).padStart(3, '0')}`,
          itemId,
          customerId: customer.id,
          createDate: order.order_date,
          type: this.getOrderTypeByPriority(order.priority),
          requestedQty: item.quantity_kg,
          requestedWarehouseId: 'WH-000', // Wildcard for flexibility
          requestedSupplierId: 'SP-000',  // Wildcard for flexibility
          allocatedQty: 0,
          allocatedWarehouseId: '',
          allocatedSupplierId: '',
          finalPricePerUnit: item.unit_price,
          totalPrice: item.total_price,
          status: 'UNFILLED',
          remark: order.special_requirements
        } as OrderRow
      })
    })
  }
}