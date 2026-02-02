'use client'

import { AllocationStatus } from '@/lib/types'

interface AssignmentLogEntry {
  timestamp: string
  orderId: string
  message: string
  action: string
  details: any
}

interface AssignmentLogDialogProps {
  isOpen: boolean
  assignmentResult: any
  assignmentLog: AssignmentLogEntry[]
  onCancel: () => void
  onApprove: () => void
  onUpdateAllocation: (index: number, newQuantity: number) => void
  onOpenManualAllocation: (order: any, index: number) => void
}

export default function AssignmentLogDialog({
  isOpen,
  assignmentResult,
  assignmentLog,
  onCancel,
  onApprove,
  onUpdateAllocation,
  onOpenManualAllocation
}: AssignmentLogDialogProps) {
  if (!isOpen) return null

  const getStatusColor = (status: AllocationStatus) => {
    switch (status) {
      case 'FULL': return 'bg-green-100 text-green-800'
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-800'
      case 'UNFILLED': return 'bg-red-100 text-red-800'
      case 'ERROR': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 flex justify-between items-center border-b">
          <h3 className="text-xl font-bold text-gray-900">Auto-Assignment Log</h3>
          <button 
            onClick={onCancel}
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
                <div className="grid grid-cols-7 gap-2 mb-2">
                  <div className="text-center text-sm font-medium text-gray-700">Order ID</div>
                  <div className="text-center text-sm font-medium text-gray-700">Item</div>
                  <div className="text-center text-sm font-medium text-gray-700">Requested Qty</div>
                  <div className="text-center text-sm font-medium text-gray-700">Assigned Qty</div>
                  <div className="text-center text-sm font-medium text-gray-700">Assigned From</div>
                  <div className="text-center text-sm font-medium text-gray-700">Status</div>
                  <div className="text-center text-sm font-medium text-gray-700">Actions</div>
                </div>
                
                {/* Allocation Rows */}
                {assignmentResult?.orders?.map((order: any, index: number) => (
                  <div key={index} className="grid grid-cols-7 gap-2 mb-2 p-2 border rounded-md hover:bg-gray-50">
                    <div className="text-center text-sm text-gray-900 truncate">{order.subOrderId}</div>
                    <div className="text-center text-sm text-gray-900">{order.itemId}</div>
                    <div className="text-center text-sm text-gray-900">{order.requestedQty} kg</div>
                    <div className="text-center">
                      <input
                        type="number"
                        value={order.allocatedQty || 0}
                        onChange={(e) => onUpdateAllocation(index, parseFloat(e.target.value) || 0)}
                        className="w-20 text-center border rounded px-2 py-1 text-sm text-gray-900"
                        min="0"
                        max={order.requestedQty}
                        step="0.1"
                      />
                    </div>
                    <div className="text-center">
                      <span className={`inline-block px-2 py-1 rounded text-sm ${
                        order.allocatedWarehouseId === order.requestedWarehouseId 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {order.allocatedWarehouseId || '-'}/{order.allocatedSupplierId || '-'}
                      </span>
                    </div>
                    <div className="text-center">
                      <span className={`inline-block px-2 py-1 rounded text-sm ${
                        order.status === 'FULL' ? 'bg-green-100 text-green-800' :
                        order.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'ERROR' ? 'bg-red-100 text-red-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-center">
                      {(order.status === 'UNFILLED' || order.status === 'PARTIAL' || order.status === 'ERROR') && (
                        <button
                          onClick={() => onOpenManualAllocation(order, index)}
                          className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                        >
                          + Allocate
                        </button>
                      )}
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
                          entry.action === 'INFO' ? 'text-blue-700' :
                          entry.action === 'SUCCESS' ? 'text-green-700' :
                          entry.action === 'WARNING' ? 'text-yellow-700' :
                          'text-red-700'
                        }`}>
                          {entry.action}
                        </span>
                        <span className="text-gray-500 text-xs">{entry.timestamp}</span>
                      </div>
                      <div className="text-gray-900">{entry.message}</div>
                      {entry.details && (
                        <div className="text-xs text-gray-600 mt-1 bg-gray-50 p-1 rounded">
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
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={onApprove}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Approve & Confirm Assignment
          </button>
        </div>
      </div>
    </div>
  )
}
