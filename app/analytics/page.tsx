'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { AnalyticsData } from '@/lib/types'
import { ApiService } from '@/utils/apiService'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function AnalyticsView() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const data = await ApiService.getAnalytics()
      setAnalytics(data)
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

  if (error || !analytics) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="text-red-800">Error: {error || 'No analytics data available'}</div>
        <button
          onClick={fetchAnalytics}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    )
  }

  const { inventory_summary, order_summary, supply_trends, sales_trends, top_customers } = analytics

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h2>
        <p className="text-gray-600">Inventory and sales performance metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 rounded-lg p-6">
          <div className="text-blue-800 text-sm font-medium">Total Inventory</div>
          <div className="text-3xl font-bold text-blue-900">
            {inventory_summary.total_inventory_kg.toFixed(1)} kg
          </div>
          <div className="text-green-700 text-sm mt-1">
            ฿{inventory_summary.total_value_thb.toLocaleString()} value
          </div>
        </div>
        
        <div className="bg-green-50 rounded-lg p-6">
          <div className="text-green-800 text-sm font-medium">Available for Sale</div>
          <div className="text-3xl font-bold text-green-900">
            {inventory_summary.available_for_sale_kg.toFixed(1)} kg
          </div>
          <div className="text-blue-700 text-sm mt-1">
            {(inventory_summary.available_for_sale_kg / inventory_summary.total_inventory_kg * 100).toFixed(1)}% utilization
          </div>
        </div>
        
        <div className="bg-orange-50 rounded-lg p-6">
          <div className="text-orange-800 text-sm font-medium">Pending Orders</div>
          <div className="text-3xl font-bold text-orange-900">
            {order_summary.pending_orders}
          </div>
          <div className="text-orange-700 text-sm mt-1">
            ฿{order_summary.total_pending_value_thb.toLocaleString()} pending value
          </div>
        </div>
        
        <div className="bg-purple-50 rounded-lg p-6">
          <div className="text-purple-800 text-sm font-medium">Weekly Orders</div>
          <div className="text-3xl font-bold text-purple-900">
            {order_summary.weekly_orders_count}
          </div>
          <div className="text-purple-700 text-sm mt-1">
            Processing: {order_summary.processing_orders}
          </div>
        </div>
      </div>

      {/* Sales Growth Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Growth Trend</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={sales_trends.map(trend => ({
                date: trend.date,
                revenue: trend.revenue_thb,
                soldKg: trend.sold_kg
              }))}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" />
              <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'revenue') {
                    return [`฿${Number(value).toLocaleString()}`, 'Revenue'];
                  } else if (name === 'soldKg') {
                    return [`${Number(value).toFixed(1)} kg`, 'Quantity Sold'];
                  }
                  return [value, name];
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="revenue" 
                name="Revenue (THB)" 
                stroke="#3b82f6" 
                strokeWidth={2}
                activeDot={{ r: 8 }} 
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="soldKg" 
                name="Quantity Sold (kg)" 
                stroke="#10b981" 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Supply Trends */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Supply Trends</h3>
          <div className="space-y-4">
            {supply_trends.map((trend, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <div>
                  <div className="font-medium text-gray-900">{trend.date}</div>
                  <div className="text-sm text-gray-600">{trend.supplied_kg.toFixed(1)} kg supplied</div>
                </div>
                <div className="text-green-700 font-semibold">
                  ฿{trend.value_thb.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Trends */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trends</h3>
          <div className="space-y-4">
            {sales_trends.map((trend, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <div>
                  <div className="font-medium text-gray-900">{trend.date}</div>
                  <div className="text-sm text-gray-600">{trend.sold_kg.toFixed(1)} kg sold</div>
                </div>
                <div className="text-blue-700 font-semibold">
                  ฿{trend.revenue_thb.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Customers */}
      <div className="mt-8 bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Customers</h3>
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Orders
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Order
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {top_customers.map((customer, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {customer.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {customer.total_orders}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-700">
                    ฿{customer.total_spent_thb.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {customer.last_order_date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
