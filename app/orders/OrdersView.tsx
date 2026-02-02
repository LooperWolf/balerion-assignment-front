'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { OrderRow, AllocationStatus, InventoryItem } from '@/lib/types'
import { ApiService } from '@/utils/apiService'
import {
  ConfirmDialog,
  ManualAllocationDialog,
  ManualReallocationDialog,
  AssignmentLogDialog
} from '@/components/dialogs'

interface OrderWithPL extends OrderRow {
  profitLoss?: {
    revenue: number
    cost: number
    profit: number
    margin: number
  }
}

interface AssignmentLogEntry {
  timestamp: string
  orderId: string
  message: string
  action: string
  details: any
}

export default function OrdersView() {
  const [orders, setOrders] = useState<OrderWithPL[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [runningAssignment, setRunningAssignment] = useState(false)
  const [showAssignmentLog, setShowAssignmentLog] = useState(false)
  const [assignmentLog, setAssignmentLog] = useState<AssignmentLogEntry[]>([])
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [assignmentResult, setAssignmentResult] = useState<any>(null)
  const [showManualReallocDialog, setShowManualReallocDialog] = useState(false)
  const [showManualAllocDialog, setShowManualAllocDialog] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<OrderWithPL | null>(null)
  const [selectedAssignmentOrder, setSelectedAssignmentOrder] = useState<any>(null)
  const [reallocSource, setReallocSource] = useState<'warehouse' | 'order'>('warehouse')
  const [reallocSourceId, setReallocSourceId] = useState('')
  const [reallocQuantity, setReallocQuantity] = useState(0)
  const [manualAllocWarehouse, setManualAllocWarehouse] = useState('')
  const [manualAllocSupplier, setManualAllocSupplier] = useState('')
  const [manualAllocQuantity, setManualAllocQuantity] = useState(0)
  const [manualAllocFromAssignment, setManualAllocFromAssignment] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [ordersData, inventoryData] = await Promise.all([
        ApiService.getOrders(),
        ApiService.getInventory()
      ])
      
      setOrders(ordersData)
      setInventory(inventoryData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const runAutoAssignment = async () => {
    try {
      setRunningAssignment(true)
      setAssignmentLog([])
      
      const data = await ApiService.runAutoAssignment()
      
      setAssignmentResult(data)
      setAssignmentLog(data.log || [])
      setShowAssignmentLog(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assignment failed')
    } finally {
      setRunningAssignment(false)
    }
  }

  const confirmAssignment = () => {
    if (assignmentResult) {
      setOrders(assignmentResult.orders)
      setShowAssignmentLog(false)
      setShowConfirmDialog(false)
    }
  }

  const cancelAssignment = () => {
    setShowAssignmentLog(false)
    setShowConfirmDialog(false)
  }

  const openManualReallocation = (order: OrderWithPL) => {
    setSelectedOrder(order)
    setReallocSource('warehouse')
    setReallocSourceId('')
    setReallocQuantity(0)
    setShowManualReallocDialog(true)
  }

  const openManualAllocation = (order: OrderWithPL) => {
    setSelectedOrder(order)
    setManualAllocWarehouse('')
    setManualAllocSupplier('')
    setManualAllocQuantity(0)
    setManualAllocFromAssignment(false)
    setShowManualAllocDialog(true)
  }

  const openManualAllocationFromAssignment = (order: any, index: number) => {
    setSelectedAssignmentOrder({ ...order, index })
    setManualAllocWarehouse(order.allocatedWarehouseId || '')
    setManualAllocSupplier(order.allocatedSupplierId || '')
    setManualAllocQuantity(order.requestedQty - (order.allocatedQty || 0))
    setManualAllocFromAssignment(true)
    setShowManualAllocDialog(true)
  }

  const executeManualReallocation = async () => {
    try {
      const updatedOrders = [...orders]
      
      const selectedOrderIndex = updatedOrders.findIndex(o => o.subOrderId === selectedOrder?.subOrderId)
      if (selectedOrderIndex !== -1) {
        updatedOrders[selectedOrderIndex].allocatedQty += reallocQuantity
        
        if (updatedOrders[selectedOrderIndex].allocatedQty >= updatedOrders[selectedOrderIndex].requestedQty) {
          updatedOrders[selectedOrderIndex].status = 'FULL'
        } else if (updatedOrders[selectedOrderIndex].allocatedQty > 0) {
          updatedOrders[selectedOrderIndex].status = 'PARTIAL'
        }
      }
      
      if (reallocSource === 'order') {
        const sourceOrderIndex = updatedOrders.findIndex(o => o.subOrderId === reallocSourceId)
        if (sourceOrderIndex !== -1) {
          updatedOrders[sourceOrderIndex].allocatedQty -= reallocQuantity
          
          if (updatedOrders[sourceOrderIndex].allocatedQty <= 0) {
            updatedOrders[sourceOrderIndex].status = 'UNFILLED'
          } else if (updatedOrders[sourceOrderIndex].allocatedQty < updatedOrders[sourceOrderIndex].requestedQty) {
            updatedOrders[sourceOrderIndex].status = 'PARTIAL'
          }
        }
      }
      
      setOrders(updatedOrders)
      closeManualReallocation()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Manual reallocation failed')
    }
  }

  const executeManualAllocation = async () => {
    try {
      if (!selectedOrder && !selectedAssignmentOrder) return
      
      const targetOrder = selectedOrder || selectedAssignmentOrder
      const quantityToAllocate = Math.min(manualAllocQuantity, targetOrder.requestedQty - (targetOrder.allocatedQty || 0))
      
      if (manualAllocFromAssignment && assignmentResult) {
        const updatedAssignmentOrders = [...assignmentResult.orders]
        const orderIndex = selectedAssignmentOrder?.index
        
        if (orderIndex !== undefined && orderIndex >= 0) {
          const order = updatedAssignmentOrders[orderIndex]
          order.allocatedQty = (order.allocatedQty || 0) + quantityToAllocate
          order.allocatedWarehouseId = manualAllocWarehouse
          order.allocatedSupplierId = manualAllocSupplier
          
          if (order.allocatedQty >= order.requestedQty) {
            order.status = 'FULL'
          } else if (order.allocatedQty > 0) {
            order.status = 'PARTIAL'
          }
          
          setAssignmentResult({ ...assignmentResult, orders: updatedAssignmentOrders })
        }
      } else {
        const updatedOrders = [...orders]
        const orderIndex = updatedOrders.findIndex(o => o.subOrderId === targetOrder.subOrderId)
        
        if (orderIndex !== -1) {
          updatedOrders[orderIndex].allocatedQty = (updatedOrders[orderIndex].allocatedQty || 0) + quantityToAllocate
          updatedOrders[orderIndex].allocatedWarehouseId = manualAllocWarehouse
          updatedOrders[orderIndex].allocatedSupplierId = manualAllocSupplier
          
          if (updatedOrders[orderIndex].allocatedQty >= updatedOrders[orderIndex].requestedQty) {
            updatedOrders[orderIndex].status = 'FULL'
          } else if (updatedOrders[orderIndex].allocatedQty > 0) {
            updatedOrders[orderIndex].status = 'PARTIAL'
          }
          
          setOrders(updatedOrders)
        }
      }
      
      const updatedInventory = [...inventory]
      const inventoryIndex = updatedInventory.findIndex(
        i => i.itemId === targetOrder.itemId && 
             i.warehouseId === manualAllocWarehouse && 
             i.supplierId === manualAllocSupplier
      )
      
      if (inventoryIndex !== -1) {
        updatedInventory[inventoryIndex].quantityAvailable -= quantityToAllocate
        setInventory(updatedInventory)
      }
      
      closeManualAllocation()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Manual allocation failed')
    }
  }

  const closeManualReallocation = () => {
    setShowManualReallocDialog(false)
    setSelectedOrder(null)
    setReallocSource('warehouse')
    setReallocSourceId('')
    setReallocQuantity(0)
  }

  const closeManualAllocation = () => {
    setShowManualAllocDialog(false)
    setSelectedOrder(null)
    setSelectedAssignmentOrder(null)
    setManualAllocWarehouse('')
    setManualAllocSupplier('')
    setManualAllocQuantity(0)
    setManualAllocFromAssignment(false)
  }

  const updateAllocationInAssignment = (index: number, newQuantity: number) => {
    if (!assignmentResult) return
    
    const updatedOrders = [...assignmentResult.orders]
    const order = updatedOrders[index]
    
    order.allocatedQty = newQuantity
    
    if (newQuantity >= order.requestedQty) {
      order.status = 'FULL'
    } else if (newQuantity > 0) {
      order.status = 'PARTIAL'
    } else {
      order.status = 'UNFILLED'
    }
    
    setAssignmentResult({ ...assignmentResult, orders: updatedOrders })
  }

  const getStatusColor = (status: AllocationStatus) => {
    switch (status) {
      case 'FULL': return 'bg-green-100 text-green-800'
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-800'
      case 'UNFILLED': return 'bg-red-100 text-red-800'
      case 'ERROR': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'EMERGENCY': return 'bg-red-100 text-red-800'
      case 'CLAIM': return 'bg-purple-100 text-purple-800'
      case 'OVERDUE': return 'bg-orange-100 text-orange-800'
      case 'DAILY': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="text-red-800">Error: {error}</div>
        <button
          onClick={fetchData}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    )
  }

  const warehouseInventory = inventory.reduce((acc: Record<string, number>, item) => {
    if (!acc[item.warehouseId]) {
      acc[item.warehouseId] = 0
    }
    acc[item.warehouseId] += item.quantityAvailable
    return acc
  }, {})

  const summary = {
    total: orders.length,
    full: orders.filter(o => o.status === 'FULL').length,
    partial: orders.filter(o => o.status === 'PARTIAL').length,
    unfilled: orders.filter(o => o.status === 'UNFILLED' || o.status === 'ERROR').length,
    totalRevenue: orders.reduce((sum, o) => sum + (o.profitLoss?.revenue || 0), 0),
    totalProfit: orders.reduce((sum, o) => sum + (o.profitLoss?.profit || 0), 0)
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Management</h2>
        <p className="text-gray-600">Manage customer orders and track profit/loss</p>
      </div>

      {/* Warehouse Inventory Summary */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Warehouse Inventory</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {Object.entries(warehouseInventory).map(([warehouseId, quantity]) => (
            <div key={warehouseId} className="bg-blue-50 rounded-md p-3 text-center">
              <div className="text-sm text-blue-800 font-medium">{warehouseId}</div>
              <div className="text-xl font-bold text-blue-900">{quantity.toFixed(1)} kg</div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <button
          onClick={runAutoAssignment}
          disabled={runningAssignment}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {runningAssignment ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              Running Assignment...
            </>
          ) : (
            <><Icon icon="ant-design:play-circle-outlined" className="text-lg" /> Run Auto-Assignment</>
          )}
        </button>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-2"
        >
          <Icon icon="ant-design:reload-outlined" className="text-lg" /> Refresh Orders
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-900">{summary.total}</div>
          <div className="text-sm text-blue-700">Total Orders</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-900">{summary.full}</div>
          <div className="text-sm text-green-700">Fully Allocated</div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-yellow-900">{summary.partial}</div>
          <div className="text-sm text-yellow-700">Partially Allocated</div>
        </div>
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-900">{summary.unfilled}</div>
          <div className="text-sm text-red-700">Unallocated</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-900">฿{summary.totalProfit.toLocaleString()}</div>
          <div className="text-sm text-purple-700">Total Profit</div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested Qty</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Allocated Qty</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Margin</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.subOrderId} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.subOrderId}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor(order.type)}`}>
                    {order.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.itemId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.requestedQty} kg</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.allocatedQty} kg</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  ฿{(order.profitLoss?.revenue || 0).toLocaleString()}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                  (order.profitLoss?.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  ฿{(order.profitLoss?.profit || 0).toLocaleString()}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                  (order.profitLoss?.margin || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {(order.profitLoss?.margin || 0).toFixed(1)}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex gap-2">
                    {(order.status === 'UNFILLED' || order.status === 'PARTIAL') && (
                      <button
                        onClick={() => openManualAllocation(order)}
                        className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-xs"
                      >
                        Allocate
                      </button>
                    )}
                    <button
                      onClick={() => openManualReallocation(order)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-xs"
                    >
                      Reallocate
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500">No orders available</div>
        </div>
      )}

      {/* Dialogs */}
      <AssignmentLogDialog
        isOpen={showAssignmentLog}
        assignmentResult={assignmentResult}
        assignmentLog={assignmentLog}
        onCancel={cancelAssignment}
        onApprove={() => setShowConfirmDialog(true)}
        onUpdateAllocation={updateAllocationInAssignment}
        onOpenManualAllocation={openManualAllocationFromAssignment}
      />

      <ConfirmDialog
        isOpen={showConfirmDialog}
        title="Confirm Assignment"
        message="Are you sure you want to apply the auto-assignment results? This will update all order allocations."
        onCancel={() => setShowConfirmDialog(false)}
        onConfirm={confirmAssignment}
      />

      <ManualReallocationDialog
        isOpen={showManualReallocDialog}
        selectedOrder={selectedOrder}
        reallocSource={reallocSource}
        reallocSourceId={reallocSourceId}
        reallocQuantity={reallocQuantity}
        orders={orders}
        warehouseInventory={warehouseInventory}
        onSourceTypeChange={setReallocSource}
        onSourceIdChange={setReallocSourceId}
        onQuantityChange={setReallocQuantity}
        onCancel={closeManualReallocation}
        onReallocate={executeManualReallocation}
      />

      <ManualAllocationDialog
        isOpen={showManualAllocDialog}
        selectedOrder={selectedOrder}
        selectedAssignmentOrder={selectedAssignmentOrder}
        manualAllocWarehouse={manualAllocWarehouse}
        manualAllocSupplier={manualAllocSupplier}
        manualAllocQuantity={manualAllocQuantity}
        inventory={inventory}
        onWarehouseChange={(warehouse) => {
          setManualAllocWarehouse(warehouse)
          setManualAllocSupplier('')
        }}
        onSupplierChange={setManualAllocSupplier}
        onQuantityChange={setManualAllocQuantity}
        onCancel={closeManualAllocation}
        onAllocate={executeManualAllocation}
      />
    </div>
  )
}
