'use client'

import { Icon } from '@iconify/react'
import { InventoryItem } from '@/lib/types'
import { useState } from 'react'

interface SupplyRelocationProps {
  inventory: InventoryItem[]
  onRelocate: (from: string, to: string, itemId: string, quantity: number) => Promise<void>
}

export default function SupplyRelocation({ inventory, onRelocate }: SupplyRelocationProps) {
  const [fromWarehouse, setFromWarehouse] = useState('')
  const [toWarehouse, setToWarehouse] = useState('')
  const [selectedItem, setSelectedItem] = useState('')
  const [quantity, setQuantity] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const warehouses = [...new Set(inventory.map(item => item.warehouseId))]
  const items = [...new Set(inventory.map(item => item.itemId))]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    if (!fromWarehouse || !toWarehouse || !selectedItem || !quantity) {
      setError('Please fill all fields')
      return
    }

    if (fromWarehouse === toWarehouse) {
      setError('Source and destination warehouses must be different')
      return
    }

    const qty = parseFloat(quantity)
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid quantity')
      return
    }

    try {
      setLoading(true)
      await onRelocate(fromWarehouse, toWarehouse, selectedItem, qty)
      // Reset form on success
      setFromWarehouse('')
      setToWarehouse('')
      setSelectedItem('')
      setQuantity('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Relocation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Supply Relocation</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <div className="text-red-800 text-sm">{error}</div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Warehouse
            </label>
            <select
              value={fromWarehouse}
              onChange={(e) => setFromWarehouse(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">Select source warehouse</option>
              {warehouses.map(warehouse => (
                <option key={warehouse} value={warehouse}>{warehouse}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Warehouse
            </label>
            <select
              value={toWarehouse}
              onChange={(e) => setToWarehouse(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">Select destination warehouse</option>
              {warehouses.map(warehouse => (
                <option key={warehouse} value={warehouse}>{warehouse}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item
            </label>
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">Select item</option>
              {items.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity (kg)
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter quantity"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              Relocating...
            </>
          ) : (
            <><Icon icon="ant-design:swap-outlined" className="text-lg" /> Relocate Supply</>
          )}
        </button>
      </form>

      {/* Current Inventory Summary */}
      <div className="mt-6">
        <h4 className="text-md font-medium text-gray-900 mb-3">Current Inventory by Warehouse</h4>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {warehouses.map(warehouse => {
            const warehouseItems = inventory.filter(item => item.warehouseId === warehouse)
            const totalQuantity = warehouseItems.reduce((sum, item) => sum + item.quantityAvailable, 0)
            
            return (
              <div key={warehouse} className="bg-gray-50 rounded-md p-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">{warehouse}</span>
                  <span className="text-sm text-gray-600">{totalQuantity.toFixed(1)} kg total</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {warehouseItems.map(item => (
                    <span key={`${item.itemId}-${item.supplierId}`} className="inline-block mr-2">
                      {item.itemId}: {item.quantityAvailable.toFixed(1)}kg
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}