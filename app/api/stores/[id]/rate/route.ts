import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

type Params = {
  params: Promise<{ id: string }>
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const user = await getSession()
    if (!user || user.role !== "normal_user") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { rating, comment } = await request.json()

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    // Check if user already rated this store
    const existingRating = await sql`
      SELECT id FROM ratings 
      WHERE store_id = ${id} AND user_id = ${user.id}
    `

    if (existingRating.length > 0) {
      // Update existing rating
      await sql`
        UPDATE ratings 
        SET rating = ${rating}, comment = ${comment || null}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${existingRating[0].id}
      `
    } else {
      // Insert new rating
      await sql`
        INSERT INTO ratings (store_id, user_id, rating, comment)
        VALUES (${id}, ${user.id}, ${rating}, ${comment || null})
      `
    }

    // Update store's average rating
    const ratingStats = await sql`
      SELECT 
        ROUND(AVG(rating)::numeric, 2) as avg_rating,
        COUNT(*) as total
      FROM ratings
      WHERE store_id = ${id}
    `

    await sql`
      UPDATE stores
      SET average_rating = ${ratingStats[0].avg_rating},
          total_ratings = ${ratingStats[0].total},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Rate store error:", error)
    return NextResponse.json({ error: "Failed to rate store" }, { status: 500 })
  }
}
