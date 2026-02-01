import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

// GET /api/supply - Get supply data
export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'public', 'mockData', 'supply.json')
    const fileContents = await fs.readFile(filePath, 'utf8')
    const supply = JSON.parse(fileContents)
    return NextResponse.json(supply)
  } catch (error) {
    console.error('Error fetching supply data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch supply data' },
      { status: 500 }
    )
  }
}

// POST /api/supply/relocate - Relocate supply between warehouses
export async function POST(request: Request) {
  try {
    const { itemId, fromWarehouse, toWarehouse, quantity } = await request.json()

    if (!itemId || !fromWarehouse || !toWarehouse || !quantity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // In a real implementation, this would update the inventory
    // For now, just return success
    return NextResponse.json({ 
      message: `Successfully relocated ${quantity}kg from ${fromWarehouse} to ${toWarehouse}` 
    })
  } catch (error) {
    console.error('Error in supply relocation:', error)
    return NextResponse.json(
      { error: 'Failed to process relocation request' },
      { status: 500 }
    )
  }
}