import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getSession()
    if (!user || user.role !== "store_owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all ratings for stores owned by this user
    const ratings = await sql`
      SELECT 
        r.id, r.rating, r.comment, r.created_at,
        u.full_name as user_name, u.email as user_email,
        s.name as store_name, s.id as store_id
      FROM ratings r
      INNER JOIN users u ON r.user_id = u.id
      INNER JOIN stores s ON r.store_id = s.id
      WHERE s.owner_id = ${user.id}
      ORDER BY r.created_at DESC
    `

    return NextResponse.json({ ratings })
  } catch (error) {
    console.error("[v0] Get owner ratings error:", error)
    return NextResponse.json({ error: "Failed to fetch ratings" }, { status: 500 })
  }
}
