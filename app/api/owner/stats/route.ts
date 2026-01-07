import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getSession()
    if (!user || user.role !== "store_owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get statistics for all stores owned by this user
    const stats = await sql`
      SELECT 
        COUNT(DISTINCT s.id) as total_stores,
        COALESCE(AVG(s.average_rating), 0) as overall_average_rating,
        COALESCE(SUM(s.total_ratings), 0) as total_ratings
      FROM stores s
      WHERE s.owner_id = ${user.id}
    `

    return NextResponse.json({ stats: stats[0] })
  } catch (error) {
    console.error("[v0] Get owner stats error:", error)
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  }
}
