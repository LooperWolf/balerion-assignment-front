'use client'

import { useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import SupplyView from '@/components/SupplyView'
import OrdersView from '@/components/OrdersView'
import AnalyticsView from '@/components/AnalyticsView'

export default function Home() {
  const [activeView, setActiveView] = useState('supply')

  return (
    <DashboardLayout activeView={activeView} setActiveView={setActiveView}>
      {activeView === 'supply' && <SupplyView />}
      {activeView === 'orders' && <OrdersView />}
      {activeView === 'analytics' && <AnalyticsView />}
    </DashboardLayout>
  )
}