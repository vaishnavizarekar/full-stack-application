import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession, hashPassword } from "@/lib/auth"
import {
  validateEmail,
  validatePassword,
  validateName,
  validateAddress,
  validateStoreName,
  validateStoreAddress,
} from "@/lib/validation"

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.role !== "system_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const {
      email,
      password,
      full_name,
      phone,
      address,
      store_name,
      store_description,
      store_address,
      store_email,
      store_phone,
      store_website,
      store_opening_hours,
      category_id,
    } = await request.json()

    // Validate user fields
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

    // Validate store fields
    const storeNameValidation = validateStoreName(store_name)
    if (!storeNameValidation.valid) {
      return NextResponse.json({ error: storeNameValidation.error }, { status: 400 })
    }

    const storeAddressValidation = validateStoreAddress(store_address)
    if (!storeAddressValidation.valid) {
      return NextResponse.json({ error: storeAddressValidation.error }, { status: 400 })
    }

    if (!category_id) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 })
    }

    // Check if email already exists
    const existingUsers = await sql`SELECT id FROM users WHERE email = ${email}`
    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 })
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user and store in transaction
    const result = await sql`
      WITH new_user AS (
        INSERT INTO users (email, password_hash, full_name, role, phone, address)
        VALUES (${email}, ${passwordHash}, ${full_name}, 'store_owner', ${phone || null}, ${address || null})
        RETURNING id
      )
      INSERT INTO stores (name, description, address, email, phone, website, opening_hours, category_id, owner_id)
      SELECT ${store_name}, ${store_description || null}, ${store_address}, ${store_email || null}, 
             ${store_phone || null}, ${store_website || null}, ${store_opening_hours || null}, 
             ${category_id}, new_user.id
      FROM new_user
      RETURNING id, name, owner_id
    `

    return NextResponse.json(
      {
        message: "Store owner and store created successfully",
        user_id: result[0].owner_id,
        store_id: result[0].id,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Create store owner with store error:", error)
    return NextResponse.json({ error: "Failed to create store owner and store" }, { status: 500 })
  }
}
