import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession, hashPassword } from "@/lib/auth"
import { validateEmail, validatePassword, validateName, validateAddress } from "@/lib/validation"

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
    const filterRole = searchParams.get("role")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    let query = `
      SELECT 
        u.id, u.email, u.full_name, u.role, u.phone, u.address, u.is_active, u.created_at,
        COALESCE(AVG(r.rating), 0) as average_store_rating,
        COUNT(DISTINCT s.id) as total_stores
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id AND u.role = 'store_owner'
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE 1=1
    `

    const params: any[] = []
    let paramIndex = 1

    if (filterName) {
      query += ` AND u.full_name ILIKE $${paramIndex}`
      params.push(`%${filterName}%`)
      paramIndex++
    }

    if (filterEmail) {
      query += ` AND u.email ILIKE $${paramIndex}`
      params.push(`%${filterEmail}%`)
      paramIndex++
    }

    if (filterAddress) {
      query += ` AND u.address ILIKE $${paramIndex}`
      params.push(`%${filterAddress}%`)
      paramIndex++
    }

    if (filterRole) {
      query += ` AND u.role = $${paramIndex}`
      params.push(filterRole)
      paramIndex++
    }

    query += ` GROUP BY u.id, u.email, u.full_name, u.role, u.phone, u.address, u.is_active, u.created_at`

    const validSortFields = ["full_name", "email", "role", "address", "created_at"]
    const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at"
    const order = sortOrder === "asc" ? "ASC" : "DESC"
    query += ` ORDER BY u.${sortField} ${order}`

    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, "SELECT COUNT(DISTINCT u.id) as total FROM")
    const countResult = await sql(countQuery.split("ORDER BY")[0], params)
    const total = Number.parseInt(countResult[0]?.total || "0")

    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`
    params.push(limit, offset)

    const users = await sql(query, params)

    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("[v0] Get users error:", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { email, password, full_name, role, phone, address } = await request.json()

    const emailValidation = validateEmail(email)
    if (!emailValidation.valid) {
      return NextResponse.json({ error: emailValidation.error }, { status: 400 })
    }

    const passwordValidation = validatePassword(password)
    if (!passwordValidation.valid) {
      return NextResponse.json({ error: passwordValidation.error }, { status: 400 })
    }

    const nameValidation = validateName(full_name)
    if (!nameValidation.valid) {
      return NextResponse.json({ error: nameValidation.error }, { status: 400 })
    }

    const addressValidation = validateAddress(address || "")
    if (!addressValidation.valid) {
      return NextResponse.json({ error: addressValidation.error }, { status: 400 })
    }

    if (!role) {
      return NextResponse.json({ error: "Role is required" }, { status: 400 })
    }

    const existingUsers = await sql`SELECT id FROM users WHERE email = ${email}`
    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)

    const result = await sql`
      INSERT INTO users (email, password_hash, full_name, role, phone, address)
      VALUES (${email}, ${passwordHash}, ${full_name}, ${role}, ${phone || null}, ${address || null})
      RETURNING id
    `

    return NextResponse.json({ user: result[0] })
  } catch (error) {
    console.error("[v0] Create user error:", error)
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
  }
}
