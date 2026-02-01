import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

// Helper methods for conversion
function getItemIdByName(name: string): string {
  const itemMap: Record<string, string> = {
    'Atlantic Salmon': 'Item-1',
    'Pacific Salmon': 'Item-2',
    'Chinook Salmon': 'Item-3',
    'Coho Salmon': 'Item-4',
    'Sockeye Salmon': 'Item-5'
  }
  return itemMap[name] || 'Item-1'
}

function getWarehouseIdByLocation(location: string): string {
  const warehouseMap: Record<string, string> = {
    'Cold Room A-1': 'WH-001',
    'Cold Room A-2': 'WH-001',
    'Cold Room B-2': 'WH-002',
    'Cold Room B-3': 'WH-002',
    'Cold Room C-1': 'WH-003'
  }
  return warehouseMap[location] || 'WH-001'
}

function getSupplierIdByName(name: string): string {
  const supplierMap: Record<string, string> = {
    'Nordic Seafoods AS': 'SP-001',
    'Vancouver Fish Co.': 'SP-002',
    'Alaskan Premium Seafoods': 'SP-003',
    'Scottish Salmon Ltd': 'SP-004',
    'Pacific Northwest Seafood': 'SP-005'
  }
  return supplierMap[name] || 'SP-001'
}

// GET /api/inventory - Get inventory data
export async function GET() {
  try {
    // Get supply data and convert to inventory format
    const filePath = path.join(process.cwd(), 'public', 'mockData', 'supply.json')
    const fileContents = await fs.readFile(filePath, 'utf8')
    const supply = JSON.parse(fileContents)
    
    // Convert supply data to inventory format
    const inventory = supply.map((s: any) => ({
      itemId: getItemIdByName(s.name),
      warehouseId: getWarehouseIdByLocation(s.storage_location),
      supplierId: getSupplierIdByName(s.supplier),
      quantityAvailable: s.weight_kg,
      basePrice: s.price_per_kg
    }))
    
    return NextResponse.json(inventory)
  } catch (error) {
    console.error('Error fetching inventory data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch inventory data' },
      { status: 500 }
    )
  }
}