import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Get user's ratings
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const ratings = await sql`
      SELECT 
        r.id, r.store_id, r.rating, r.comment, r.created_at, r.updated_at,
        s.name as store_name
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE r.user_id = ${user.id}
      ORDER BY r.updated_at DESC
    `

    return NextResponse.json({ ratings })
  } catch (error) {
    console.error("[v0] Get user ratings error:", error)
    return NextResponse.json({ error: "Failed to fetch ratings" }, { status: 500 })
  }
}
