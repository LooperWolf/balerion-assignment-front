'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@iconify/react'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()

  const getActiveView = () => {
    if (pathname === '/orders' || pathname.startsWith('/orders')) return 'orders'
    if (pathname === '/supply' || pathname.startsWith('/supply')) return 'supply'
    if (pathname === '/analytics' || pathname.startsWith('/analytics')) return 'analytics'
    return 'orders'
  }

  const activeView = getActiveView()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Link href="/" className="text-2xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
                  Salmon Supply Dashboard
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">Inventory Management System</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <nav className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Navigation</h2>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/orders"
                    className={`w-full text-left px-4 py-2 rounded-md text-sm font-medium transition-colors block ${
                      activeView === 'orders'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon icon="ant-design:ordered-list-outlined" width={16} className="inline mr-2" /> Order Management
                  </Link>
                </li>
                <li>
                  <Link
                    href="/supply"
                    className={`w-full text-left px-4 py-2 rounded-md text-sm font-medium transition-colors block ${
                      activeView === 'supply'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon icon="ant-design:shop-outlined" width={16} className="inline mr-2" /> Supply Management
                  </Link>
                </li>
                <li>
                  <Link
                    href="/analytics"
                    className={`w-full text-left px-4 py-2 rounded-md text-sm font-medium transition-colors block ${
                      activeView === 'analytics'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon icon="ant-design:line-chart-outlined" width={16} className="inline mr-2" /> Analytics
                  </Link>
                </li>
              </ul>
            </div>
          </nav>

          {/* Main Content Area */}
          <main className="flex-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
