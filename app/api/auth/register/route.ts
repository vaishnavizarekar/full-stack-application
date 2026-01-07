import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { hashPassword, createToken, setSession } from "@/lib/auth"
import { validateEmail, validatePassword, validateName, validateAddress } from "@/lib/validation"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"
    if (!rateLimit(`register:${ip}`, 3, 600000)) {
      return rateLimitResponse()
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

    if (!["normal_user", "store_owner"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }

    const existingUsers = await sql`
      SELECT id FROM users WHERE email = ${email}
    `

    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)

    const result = await sql`
      INSERT INTO users (email, password_hash, full_name, role, phone, address)
      VALUES (${email}, ${passwordHash}, ${full_name}, ${role}, ${phone || null}, ${address || null})
      RETURNING id, email, full_name, role, phone, address, is_active
    `

    const user = result[0]

    const token = await createToken({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      address: user.address,
      is_active: user.is_active,
    })

    await setSession(token)

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
