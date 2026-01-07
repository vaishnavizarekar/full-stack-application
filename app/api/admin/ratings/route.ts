import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const ratings = await sql`
      SELECT 
        r.id, r.rating, r.comment, r.created_at,
        u.full_name as user_name,
        s.name as store_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      ORDER BY r.created_at DESC
      LIMIT 100
    `

    return NextResponse.json({ ratings })
  } catch (error) {
    console.error("[v0] Get ratings error:", error)
    return NextResponse.json({ error: "Failed to fetch ratings" }, { status: 500 })
  }
}
