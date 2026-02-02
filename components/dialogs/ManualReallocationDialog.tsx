'use client'

import { Icon } from '@iconify/react'
import { AllocationStatus, OrderRow } from '@/lib/types'

interface ManualReallocationDialogProps {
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

export default function ManualReallocationDialog({
  isOpen,
  selectedOrder,
  reallocSource,
  reallocSourceId,
  reallocQuantity,
  orders,
  warehouseInventory,
  onSourceTypeChange,
  onSourceIdChange,
  onQuantityChange,
  onCancel,
  onReallocate
}: ManualReallocationDialogProps) {
  if (!isOpen || !selectedOrder) return null

  const getStatusColor = (status: AllocationStatus) => {
    switch (status) {
      case 'FULL': return 'bg-green-100 text-green-800'
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-800'
      case 'UNFILLED': return 'bg-red-100 text-red-800'
      case 'ERROR': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSourceAvailable = () => {
    if (reallocSource === 'warehouse') {
      return warehouseInventory[reallocSourceId] || 0
    } else if (reallocSource === 'order') {
      const sourceOrder = orders.find(o => o.subOrderId === reallocSourceId)
      return sourceOrder ? sourceOrder.allocatedQty : 0
    }
    return 0
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Manual Reallocation</h3>
          <p className="text-gray-600 mt-1">
            Reallocate salmon for order {selectedOrder.subOrderId}
          </p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Current Order Details</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Order ID:</span>
                  <div className="font-medium text-gray-900">{selectedOrder.subOrderId}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Current Allocation:</span>
                  <div className="font-medium text-gray-900">{selectedOrder.allocatedQty} kg</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Requested Quantity:</span>
                  <div className="font-medium text-gray-900">{selectedOrder.requestedQty} kg</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Status:</span>
                  <div>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Source Selection</h4>
            <div className="space-y-4">
              <div>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="sourceType"
                    value="warehouse"
                    checked={reallocSource === 'warehouse'}
                    onChange={(e) => onSourceTypeChange(e.target.value as 'warehouse' | 'order')}
                    className="mr-2"
                  />
                  <Icon icon="ant-design:shop-outlined" width={20} height={20} className="text-gray-600 mr-2" />
                  <span className="font-medium text-gray-900">From Warehouse</span>
                </label>
                {reallocSource === 'warehouse' && (
                  <div className="ml-6 mt-2">
                    <select
                      value={reallocSourceId}
                      onChange={(e) => onSourceIdChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    >
                      <option value="">Select Warehouse</option>
                      {Object.keys(warehouseInventory).map(warehouseId => (
                        <option key={warehouseId} value={warehouseId}>
                          {warehouseId} ({warehouseInventory[warehouseId].toFixed(1)} kg available)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              
              <div>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="sourceType"
                    value="order"
                    checked={reallocSource === 'order'}
                    onChange={(e) => onSourceTypeChange(e.target.value as 'warehouse' | 'order')}
                    className="mr-2"
                  />
                  <Icon icon="ant-design:swap-outlined" width={20} height={20} className="text-gray-600 mr-2" />
                  <span className="font-medium text-gray-900">From Another Order</span>
                </label>
                {reallocSource === 'order' && (
                  <div className="ml-6 mt-2">
                    <select
                      value={reallocSourceId}
                      onChange={(e) => onSourceIdChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    >
                      <option value="">Select Source Order</option>
                      {orders
                        .filter(order => order.subOrderId !== selectedOrder.subOrderId && order.allocatedQty > 0)
                        .map(order => (
                          <option key={order.subOrderId} value={order.subOrderId}>
                            {order.subOrderId} ({order.allocatedQty} kg allocated)
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Allocation Amount</h4>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={reallocQuantity}
                onChange={(e) => onQuantityChange(Number(e.target.value))}
                min="0"
                step="0.1"
                max={getSourceAvailable()}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                placeholder="Enter quantity in kg"
              />
              <span className="text-gray-600">kg</span>
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Available from source: {getSourceAvailable()} kg
            </div>
            {reallocQuantity > getSourceAvailable() && (
              <div className="flex items-center gap-1 text-sm text-red-500 mt-1">
                <Icon icon="ant-design:warning-outlined" width={16} height={16} />
                <span>Quantity exceeds available amount</span>
              </div>
            )}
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
            onClick={onReallocate}
            disabled={reallocQuantity <= 0 || reallocQuantity > getSourceAvailable() || !reallocSourceId}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reallocate
          </button>
        </div>
      </div>
    </div>
  )
}
