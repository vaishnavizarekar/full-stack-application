import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userStats = await sql`SELECT COUNT(*) as total FROM users`
    const storeStats = await sql`SELECT COUNT(*) as total FROM stores`
    const ratingStats = await sql`SELECT COUNT(*) as total FROM ratings`

    return NextResponse.json({
      stats: {
        total_users: Number.parseInt(userStats[0].total),
        total_stores: Number.parseInt(storeStats[0].total),
        total_ratings: Number.parseInt(ratingStats[0].total),
      },
    })
  } catch (error) {
    console.error("[v0] Get admin stats error:", error)
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  }
}
