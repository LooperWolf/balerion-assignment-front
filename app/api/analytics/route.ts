import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

// GET /api/analytics - Get analytics data
export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'public', 'mockData', 'analytics.json')
    const fileContents = await fs.readFile(filePath, 'utf8')
    const analytics = JSON.parse(fileContents)
    return NextResponse.json(analytics)
  } catch (error) {
    console.error('Error fetching analytics data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    )
  }
}