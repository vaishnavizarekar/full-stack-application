import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { validateStoreName, validateStoreAddress } from "@/lib/validation"

export async function GET() {
  try {
    const user = await getSession()
    if (!user || user.role !== "store_owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const stores = await sql`
      SELECT 
        s.id, s.name, s.description, s.address, s.phone, 
        s.email, s.website, s.opening_hours, s.logo_url, 
        s.average_rating, s.total_ratings, s.is_active,
        c.name as category_name, c.id as category_id
      FROM stores s
      LEFT JOIN categories c ON s.category_id = c.id
      WHERE s.owner_id = ${user.id}
      ORDER BY s.created_at DESC
    `

    return NextResponse.json({ stores })
  } catch (error) {
    console.error("[v0] Get owner stores error:", error)
    return NextResponse.json({ error: "Failed to fetch stores" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.role !== "store_owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description, address, phone, email, website, opening_hours, category_id } = await request.json()

    const nameValidation = validateStoreName(name)
    if (!nameValidation.valid) {
      return NextResponse.json({ error: nameValidation.error }, { status: 400 })
    }

    const addressValidation = validateStoreAddress(address)
    if (!addressValidation.valid) {
      return NextResponse.json({ error: addressValidation.error }, { status: 400 })
    }

    if (!category_id) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO stores (owner_id, category_id, name, description, address, phone, email, website, opening_hours)
      VALUES (${user.id}, ${category_id}, ${name}, ${description || null}, ${address}, ${phone || null}, 
              ${email || null}, ${website || null}, ${opening_hours || null})
      RETURNING id, name
    `

    return NextResponse.json({ store: result[0] })
  } catch (error) {
    console.error("[v0] Create store error:", error)
    return NextResponse.json({ error: "Failed to create store" }, { status: 500 })
  }
}
