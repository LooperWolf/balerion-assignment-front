'use client'

import { useState, useEffect } from 'react'
import { OrderRow, AllocationStatus, InventoryItem } from '@/lib/types'
import { ApiService } from '@/utils/apiService'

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
      setAssignmentLog([]) // Clear previous logs
      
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

  // Calculate warehouse inventory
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
            '🚀 Run Auto-Assignment'
          )}
        </button>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
        >
          🔄 Refresh Orders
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Item
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Requested Qty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Allocated Qty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Revenue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Profit
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Margin
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.subOrderId} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {order.subOrderId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor(order.type)}`}>
                    {order.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.itemId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {order.requestedQty} kg
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {order.allocatedQty} kg
                </td>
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

      {/* Assignment Log Modal */}
      {showAssignmentLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 flex justify-between items-center border-b">
              <h3 className="text-xl font-bold text-gray-900">Auto-Assignment Log</h3>
              <button 
                onClick={() => setShowAssignmentLog(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {/* Assignment Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-900">{assignmentResult?.summary?.totalOrders || 0}</div>
                  <div className="text-sm text-blue-700">Total Orders</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-900">{assignmentResult?.summary?.fullyAllocated || 0}</div>
                  <div className="text-sm text-green-700">Fully Allocated</div>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-900">{assignmentResult?.summary?.partiallyAllocated || 0}</div>
                  <div className="text-sm text-yellow-700">Partially Allocated</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-red-900">{assignmentResult?.summary?.unallocated || 0}</div>
                  <div className="text-sm text-red-700">Unallocated</div>
                </div>
              </div>

              {/* Allocation Heatmap/Diagram */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Warehouse Allocation Map</h4>
                <div className="bg-white border rounded-lg p-4 overflow-x-auto">
                  <div className="min-w-full">
                    {/* Headers */}
                    <div className="grid grid-cols-5 gap-2 mb-2">
                      <div className="text-center text-sm font-medium text-gray-700">Order ID</div>
                      <div className="text-center text-sm font-medium text-gray-700">Item</div>
                      <div className="text-center text-sm font-medium text-gray-700">Requested From</div>
                      <div className="text-center text-sm font-medium text-gray-700">Assigned From</div>
                      <div className="text-center text-sm font-medium text-gray-700">Status</div>
                    </div>
                    
                    {/* Allocation Rows */}
                    {assignmentResult?.orders?.map((order: any, index: number) => (
                      <div key={index} className="grid grid-cols-5 gap-2 mb-2 p-2 border rounded-md hover:bg-gray-50">
                        <div className="text-sm text-gray-900 truncate">{order.subOrderId}</div>
                        <div className="text-sm text-gray-900">{order.itemId}</div>
                        <div className="text-sm">
                          <span className="inline-block px-2 py-1 bg-gray-100 rounded text-gray-700">
                            {order.requestedWarehouseId}/{order.requestedSupplierId}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className={`inline-block px-2 py-1 rounded ${
                            order.allocatedWarehouseId === order.requestedWarehouseId 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {order.allocatedWarehouseId}/{order.allocatedSupplierId}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className={`inline-block px-2 py-1 rounded ${
                            order.status === 'FULL' ? 'bg-green-100 text-green-800' :
                            order.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-800' :
                            order.status === 'ERROR' ? 'bg-red-100 text-red-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    )) || (
                      <div className="text-center text-gray-500 py-4">No allocation data available</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Process Log */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Detailed Process Log</h4>
                <div className="border rounded-md max-h-60 overflow-y-auto">
                  {assignmentLog.length > 0 ? (
                    <ul className="divide-y">
                      {assignmentLog.map((entry, index) => (
                        <li key={index} className="p-3 text-sm">
                          <div className="flex justify-between">
                            <span className={`font-medium ${
                              entry.action === 'INFO' ? 'text-blue-600' :
                              entry.action === 'SUCCESS' ? 'text-green-600' :
                              entry.action === 'WARNING' ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              {entry.action}
                            </span>
                            <span className="text-gray-500 text-xs">{entry.timestamp}</span>
                          </div>
                          <div className="text-gray-700">{entry.message}</div>
                          {entry.details && (
                            <div className="text-xs text-gray-500 mt-1 bg-gray-50 p-1 rounded">
                              {JSON.stringify(entry.details)}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="p-3 text-gray-500 text-center">No logs available</div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t flex justify-end gap-3">
              <button
                onClick={cancelAssignment}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowConfirmDialog(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Approve & Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Assignment</h3>
              <p className="text-gray-700 mb-4">
                Are you sure you want to apply the auto-assignment results? This will update all order allocations.
              </p>
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={confirmAssignment}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}