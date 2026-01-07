import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

type Params = {
  params: Promise<{ id: string }>
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Get store_id before deleting
    const ratings = await sql`SELECT store_id FROM ratings WHERE id = ${id}`
    if (ratings.length === 0) {
      return NextResponse.json({ error: "Rating not found" }, { status: 404 })
    }

    const storeId = ratings[0].store_id

    // Delete rating
    await sql`DELETE FROM ratings WHERE id = ${id}`

    // Update store's average rating
    const ratingStats = await sql`
      SELECT 
        COALESCE(ROUND(AVG(rating)::numeric, 2), 0) as avg_rating,
        COUNT(*) as total
      FROM ratings
      WHERE store_id = ${storeId}
    `

    await sql`
      UPDATE stores
      SET average_rating = ${ratingStats[0].avg_rating},
          total_ratings = ${ratingStats[0].total}
      WHERE id = ${storeId}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete rating error:", error)
    return NextResponse.json({ error: "Failed to delete rating" }, { status: 500 })
  }
}
