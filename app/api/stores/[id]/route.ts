import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth" // Import getSession function

type Params = {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const user = await getSession()

    const { id } = await params

    const stores = await sql`
      SELECT 
        s.id, s.name, s.description, s.address, s.phone, 
        s.email, s.website, s.opening_hours, s.logo_url, 
        s.average_rating, s.total_ratings,
        c.name as category_name
      FROM stores s
      LEFT JOIN categories c ON s.category_id = c.id
      WHERE s.id = ${id} AND s.is_active = true
    `

    if (stores.length === 0) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 })
    }

    const ratings = await sql`
      SELECT 
        r.id, r.rating, r.comment, r.created_at,
        u.full_name as user_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ${id}
      ORDER BY r.created_at DESC
    `

    let userRating = null
    if (user) {
      const userRatingResult = await sql`
        SELECT rating, comment 
        FROM ratings 
        WHERE store_id = ${id} AND user_id = ${user.id}
      `
      if (userRatingResult.length > 0) {
        userRating = userRatingResult[0]
      }
    }

    return NextResponse.json({
      store: stores[0],
      ratings,
      userRating,
    })
  } catch (error) {
    console.error("[v0] Get store error:", error)
    return NextResponse.json({ error: "Failed to fetch store" }, { status: 500 })
  }
}
