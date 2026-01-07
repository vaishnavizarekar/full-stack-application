import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession, hashPassword, verifyPassword } from "@/lib/auth"
import { validatePassword } from "@/lib/validation"

export async function PUT(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { currentPassword, newPassword } = await request.json()

    // Validate new password
    const passwordValidation = validatePassword(newPassword)
    if (!passwordValidation.valid) {
      return NextResponse.json({ error: passwordValidation.error }, { status: 400 })
    }

    // Get current password hash
    const userRecord = await sql`
      SELECT password_hash FROM users WHERE id = ${user.id}
    `

    if (userRecord.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Verify current password
    const isValid = await verifyPassword(currentPassword, userRecord[0].password_hash)
    if (!isValid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 })
    }

    // Hash and update new password
    const newPasswordHash = await hashPassword(newPassword)
    await sql`
      UPDATE users 
      SET password_hash = ${newPasswordHash}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${user.id}
    `

    return NextResponse.json({ success: true, message: "Password updated successfully" })
  } catch (error) {
    console.error("[v0] Update password error:", error)
    return NextResponse.json({ error: "Failed to update password" }, { status: 500 })
  }
}
