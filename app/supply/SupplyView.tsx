'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { InventoryItem } from '@/lib/types'
import { ApiService } from '@/utils/apiService'

export default function SupplyView() {
  const [supply, setSupply] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSupplyData()
  }, [])

  const fetchSupplyData = async () => {
    try {
      setLoading(true)
      const data = await ApiService.getInventory()
      setSupply(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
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
          onClick={fetchSupplyData}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    )
  }

  const totalInventory = supply.reduce((sum, item) => sum + item.quantityAvailable, 0)
  const totalValue = supply.reduce((sum, item) => sum + (item.quantityAvailable * item.basePrice), 0)
  const warehouses = [...new Set(supply.map(item => item.warehouseId))]

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Supply Management</h2>
        <p className="text-gray-600">Manage salmon inventory across suppliers and warehouses</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 rounded-lg p-6">
          <div className="text-blue-800 text-sm font-medium">Total Inventory</div>
          <div className="text-3xl font-bold text-blue-900">{totalInventory.toFixed(1)} kg</div>
        </div>
        <div className="bg-green-50 rounded-lg p-6">
          <div className="text-green-800 text-sm font-medium">Total Value</div>
          <div className="text-3xl font-bold text-green-900">฿{totalValue.toLocaleString()}</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-6">
          <div className="text-purple-800 text-sm font-medium">Warehouses</div>
          <div className="text-3xl font-bold text-purple-900">{warehouses.length}</div>
        </div>
        <div className="bg-orange-50 rounded-lg p-6">
          <div className="text-orange-800 text-sm font-medium">Items</div>
          <div className="text-3xl font-bold text-orange-900">
            {[...new Set(supply.map(s => s.itemId))].length}
          </div>
        </div>
      </div>


      {/* Supply Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Item ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Warehouse
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Supplier
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Available Qty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Base Price (฿/kg)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Value
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Utilization
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {supply
              .sort((a, b) => b.quantityAvailable - a.quantityAvailable)
              .map((item) => {
                const totalValue = item.quantityAvailable * item.basePrice
                const utilization = Math.min((item.quantityAvailable / 100) * 100, 100)
                
                return (
                  <tr key={`${item.itemId}-${item.warehouseId}-${item.supplierId}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.itemId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.warehouseId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.supplierId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.quantityAvailable.toFixed(1)} kg
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ฿{item.basePrice.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-700">
                      ฿{totalValue.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`h-2 rounded-full ${
                              utilization > 80 ? 'bg-red-500' : 
                              utilization > 50 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${utilization}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-900">{utilization.toFixed(0)}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      {supply.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500">No supply data available</div>
        </div>
      )}
    </div>
  )
}
