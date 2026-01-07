import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { validateStoreName, validateStoreAddress } from "@/lib/validation"

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const sortBy = searchParams.get("sortBy") || "created_at"
    const sortOrder = searchParams.get("sortOrder") || "desc"
    const filterName = searchParams.get("name")
    const filterEmail = searchParams.get("email")
    const filterAddress = searchParams.get("address")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    let query = `
      SELECT 
        s.id, s.name, s.description, s.address, s.email, s.phone, s.average_rating, 
        s.total_ratings, s.is_active, s.created_at,
        c.name as category_name,
        u.full_name as owner_name
      FROM stores s
      LEFT JOIN categories c ON s.category_id = c.id
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE 1=1
    `

    const params: any[] = []
    let paramIndex = 1

    if (filterName) {
      query += ` AND s.name ILIKE $${paramIndex}`
      params.push(`%${filterName}%`)
      paramIndex++
    }

    if (filterEmail) {
      query += ` AND s.email ILIKE $${paramIndex}`
      params.push(`%${filterEmail}%`)
      paramIndex++
    }

    if (filterAddress) {
      query += ` AND s.address ILIKE $${paramIndex}`
      params.push(`%${filterAddress}%`)
      paramIndex++
    }

    const validSortFields = ["name", "email", "address", "average_rating", "created_at"]
    const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at"
    const order = sortOrder === "asc" ? "ASC" : "DESC"
    query += ` ORDER BY s.${sortField} ${order}`

    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, "SELECT COUNT(s.id) as total FROM")
    const countResult = await sql(countQuery.split("ORDER BY")[0], params)
    const total = Number.parseInt(countResult[0]?.total || "0")

    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`
    params.push(limit, offset)

    const stores = await sql(query, params)

    return NextResponse.json({
      stores,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("[v0] Get admin stores error:", error)
    return NextResponse.json({ error: "Failed to fetch stores" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description, address, email, phone, website, opening_hours, category_id, owner_id } =
      await request.json()

    // Validate store name
    const nameValidation = validateStoreName(name)
    if (!nameValidation.valid) {
      return NextResponse.json({ error: nameValidation.error }, { status: 400 })
    }

    // Validate store address
    const addressValidation = validateStoreAddress(address)
    if (!addressValidation.valid) {
      return NextResponse.json({ error: addressValidation.error }, { status: 400 })
    }

    // Validate email if provided
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
      }
    }

    if (!category_id) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 })
    }

    if (!owner_id) {
      return NextResponse.json({ error: "Store owner is required" }, { status: 400 })
    }

    // Verify owner exists and is a store owner
    const ownerCheck = await sql`
      SELECT id, role FROM users WHERE id = ${owner_id} AND role = 'store_owner' AND is_active = true
    `

    if (ownerCheck.length === 0) {
      return NextResponse.json({ error: "Invalid store owner" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO stores (name, description, address, email, phone, website, opening_hours, category_id, owner_id)
      VALUES (${name}, ${description || null}, ${address}, ${email || null}, ${phone || null}, 
              ${website || null}, ${opening_hours || null}, ${category_id}, ${owner_id})
      RETURNING id, name, description, address, email, phone, average_rating, total_ratings, is_active, created_at
    `

    return NextResponse.json({ store: result[0] }, { status: 201 })
  } catch (error) {
    console.error("[v0] Create store error:", error)
    return NextResponse.json({ error: "Failed to create store" }, { status: 500 })
  }
}
