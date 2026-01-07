import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const search = searchParams.get("search")
    const sortBy = searchParams.get("sortBy") || "average_rating"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    let query = `
      SELECT 
        s.id, s.name, s.description, s.address, s.phone, 
        s.email, s.website, s.opening_hours, s.logo_url, 
        s.average_rating, s.total_ratings,
        c.name as category_name
        ${user ? `, (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = ${user.id}) as user_rating` : ""}
      FROM stores s
      LEFT JOIN categories c ON s.category_id = c.id
      WHERE s.is_active = true
    `

    const params: (string | number)[] = []

    if (category) {
      query += ` AND c.name = $${params.length + 1}`
      params.push(category)
    }

    if (search) {
      query += ` AND (s.name ILIKE $${params.length + 1} OR s.description ILIKE $${params.length + 1} OR s.address ILIKE $${params.length + 1})`
      params.push(`%${search}%`)
    }

    const validSortFields = ["name", "average_rating", "total_ratings"]
    const sortField = validSortFields.includes(sortBy) ? sortBy : "average_rating"
    const order = sortOrder === "asc" ? "ASC" : "DESC"
    query += ` ORDER BY s.${sortField} ${order}, s.name ASC`

    const stores = await sql(query, params)

    return NextResponse.json({ stores })
  } catch (error) {
    console.error("[v0] Get stores error:", error)
    return NextResponse.json({ error: "Failed to fetch stores" }, { status: 500 })
  }
}
