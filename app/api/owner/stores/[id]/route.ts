import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

type Params = {
  params: Promise<{ id: string }>
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const user = await getSession()
    if (!user || user.role !== "store_owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { name, description, address, phone, email, website, opening_hours, category_id, is_active } =
      await request.json()

    // Verify ownership
    const stores = await sql`
      SELECT id FROM stores 
      WHERE id = ${id} AND owner_id = ${user.id}
    `

    if (stores.length === 0) {
      return NextResponse.json({ error: "Store not found or unauthorized" }, { status: 404 })
    }

    await sql`
      UPDATE stores
      SET 
        name = ${name},
        description = ${description || null},
        address = ${address},
        phone = ${phone || null},
        email = ${email || null},
        website = ${website || null},
        opening_hours = ${opening_hours || null},
        category_id = ${category_id},
        is_active = ${is_active},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Update store error:", error)
    return NextResponse.json({ error: "Failed to update store" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const user = await getSession()
    if (!user || user.role !== "store_owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Verify ownership
    const stores = await sql`
      SELECT id FROM stores 
      WHERE id = ${id} AND owner_id = ${user.id}
    `

    if (stores.length === 0) {
      return NextResponse.json({ error: "Store not found or unauthorized" }, { status: 404 })
    }

    await sql`DELETE FROM stores WHERE id = ${id}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete store error:", error)
    return NextResponse.json({ error: "Failed to delete store" }, { status: 500 })
  }
}
