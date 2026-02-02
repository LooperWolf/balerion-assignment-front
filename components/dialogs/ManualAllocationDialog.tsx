'use client'

import { Icon } from '@iconify/react'
import { AllocationStatus, InventoryItem } from '@/lib/types'

interface OrderWithStatus {
  subOrderId: string
  itemId: string
  allocatedQty: number
  requestedQty: number
  status: AllocationStatus
}

interface ManualAllocationDialogProps {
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

export default function ManualAllocationDialog({
  isOpen,
  selectedOrder,
  selectedAssignmentOrder,
  manualAllocWarehouse,
  manualAllocSupplier,
  manualAllocQuantity,
  inventory,
  onWarehouseChange,
  onSupplierChange,
  onQuantityChange,
  onCancel,
  onAllocate
}: ManualAllocationDialogProps) {
  if (!isOpen || (!selectedOrder && !selectedAssignmentOrder)) return null

  const targetOrder = selectedOrder || selectedAssignmentOrder

  const getStatusColor = (status: AllocationStatus) => {
    switch (status) {
      case 'FULL': return 'bg-green-100 text-green-800'
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-800'
      case 'UNFILLED': return 'bg-red-100 text-red-800'
      case 'ERROR': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getAvailableInventoryForItem = (itemId: string) => {
    return inventory.filter(item => item.itemId === itemId && item.quantityAvailable > 0)
  }

  const getWarehouseInventoryForItem = (itemId: string, warehouseId: string) => {
    const item = inventory.find(i => i.itemId === itemId && i.warehouseId === warehouseId)
    return item ? item.quantityAvailable : 0
  }

  const maxAllocatable = Math.min(
    targetOrder.requestedQty - (targetOrder.allocatedQty || 0),
    getWarehouseInventoryForItem(targetOrder.itemId, manualAllocWarehouse) || 0
  )

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Manual Allocation</h3>
          <p className="text-gray-600 mt-1">
            Assign salmon to order {targetOrder.subOrderId}
          </p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Order Details</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Order ID:</span>
                  <div className="font-medium text-gray-900">{targetOrder.subOrderId}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Item ID:</span>
                  <div className="font-medium text-gray-900">{targetOrder.itemId}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Current Allocation:</span>
                  <div className="font-medium text-gray-900">{targetOrder.allocatedQty || 0} kg</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Requested Quantity:</span>
                  <div className="font-medium text-gray-900">{targetOrder.requestedQty} kg</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Remaining to Allocate:</span>
                  <div className="font-medium text-blue-700">
                    {targetOrder.requestedQty - (targetOrder.allocatedQty || 0)} kg
                  </div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Status:</span>
                  <div>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(targetOrder.status)}`}>
                      {targetOrder.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Source Warehouse</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Warehouse
                </label>
                <select
                  value={manualAllocWarehouse}
                  onChange={(e) => onWarehouseChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="">Select Warehouse</option>
                  {[...new Set(getAvailableInventoryForItem(targetOrder.itemId).map(i => i.warehouseId))].map(warehouseId => (
                    <option key={warehouseId} value={warehouseId}>
                      {warehouseId}
                    </option>
                  ))}
                </select>
              </div>

              {manualAllocWarehouse && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Supplier
                  </label>
                  <select
                    value={manualAllocSupplier}
                    onChange={(e) => onSupplierChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  >
                    <option value="">Select Supplier</option>
                    {getAvailableInventoryForItem(targetOrder.itemId)
                      .filter(i => i.warehouseId === manualAllocWarehouse)
                      .map(item => (
                        <option key={item.supplierId} value={item.supplierId}>
                          {item.supplierId} ({item.quantityAvailable.toFixed(1)} kg available @ ฿{item.basePrice}/kg)
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {manualAllocWarehouse && manualAllocSupplier && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <span className="text-sm text-blue-900 font-medium">
                    Available: {getWarehouseInventoryForItem(
                      targetOrder.itemId,
                      manualAllocWarehouse
                    )} kg in {manualAllocWarehouse}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Allocation Amount</h4>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={manualAllocQuantity}
                onChange={(e) => onQuantityChange(Number(e.target.value))}
                min="0"
                step="0.1"
                max={maxAllocatable}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                placeholder="Enter quantity in kg"
              />
              <span className="text-gray-600">kg</span>
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Max allocatable: {maxAllocatable} kg
            </div>
            {manualAllocQuantity > getWarehouseInventoryForItem(targetOrder.itemId, manualAllocWarehouse) && (
              <div className="flex items-center gap-1 text-sm text-red-500 mt-1">
                <Icon icon="ant-design:warning-outlined" width={16} height={16} />
                <span>Quantity exceeds available inventory</span>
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
            onClick={onAllocate}
            disabled={
              manualAllocQuantity <= 0 || 
              !manualAllocWarehouse || 
              !manualAllocSupplier ||
              manualAllocQuantity > getWarehouseInventoryForItem(targetOrder.itemId, manualAllocWarehouse)
            }
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Allocate
          </button>
        </div>
      </div>
    </div>
  )
}
