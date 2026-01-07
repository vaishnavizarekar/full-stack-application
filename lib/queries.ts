import { sql } from "./db"

export type Store = {
  id: number
  name: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  logo_url: string
  category_id: number
  owner_id: number
  average_rating: number
  total_ratings: number
  opening_hours: string
  is_active: boolean
  created_at: Date
  updated_at: Date
  category_name?: string
}

export type Category = {
  id: number
  name: string
  description: string
  created_at: Date
  updated_at: Date
}

export type Rating = {
  id: number
  store_id: number
  user_id: number
  rating: number
  comment: string
  created_at: Date
  updated_at: Date
  user_name?: string
}

// Store queries
export async function getAllStores(categoryId?: number, searchQuery?: string) {
  let query = `
    SELECT s.*, c.name as category_name 
    FROM stores s
    LEFT JOIN categories c ON s.category_id = c.id
    WHERE s.is_active = true
  `
  const params: any[] = []

  if (categoryId) {
    params.push(categoryId)
    query += ` AND s.category_id = $${params.length}`
  }

  if (searchQuery) {
    params.push(`%${searchQuery}%`)
    query += ` AND (s.name ILIKE $${params.length} OR s.description ILIKE $${params.length})`
  }

  query += " ORDER BY s.average_rating DESC, s.created_at DESC"

  return sql(query, params)
}

export async function getStoreById(id: number) {
  const result = await sql`
    SELECT s.*, c.name as category_name 
    FROM stores s
    LEFT JOIN categories c ON s.category_id = c.id
    WHERE s.id = ${id}
  `
  return result[0] as Store | undefined
}

export async function getStoresByOwner(ownerId: number) {
  return sql`
    SELECT s.*, c.name as category_name 
    FROM stores s
    LEFT JOIN categories c ON s.category_id = c.id
    WHERE s.owner_id = ${ownerId}
    ORDER BY s.created_at DESC
  ` as Promise<Store[]>
}

export async function createStore(data: {
  name: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  logo_url: string
  category_id: number
  owner_id: number
  opening_hours: string
}) {
  const result = await sql`
    INSERT INTO stores (
      name, description, address, phone, email, website, 
      logo_url, category_id, owner_id, opening_hours, 
      average_rating, total_ratings, is_active
    )
    VALUES (
      ${data.name}, ${data.description}, ${data.address}, 
      ${data.phone}, ${data.email}, ${data.website}, 
      ${data.logo_url}, ${data.category_id}, ${data.owner_id}, 
      ${data.opening_hours}, 0, 0, true
    )
    RETURNING *
  `
  return result[0] as Store
}

export async function updateStore(id: number, data: Partial<Store>) {
  const fields: string[] = []
  const values: any[] = []
  let paramIndex = 1

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && key !== "id") {
      fields.push(`${key} = $${paramIndex}`)
      values.push(value)
      paramIndex++
    }
  })

  if (fields.length === 0) return null

  values.push(id)
  const query = `
    UPDATE stores 
    SET ${fields.join(", ")}, updated_at = NOW()
    WHERE id = $${paramIndex}
    RETURNING *
  `

  const result = await sql(query, values)
  return result[0] as Store
}

export async function deleteStore(id: number) {
  await sql`DELETE FROM ratings WHERE store_id = ${id}`
  await sql`DELETE FROM stores WHERE id = ${id}`
}

// Category queries
export async function getAllCategories() {
  return sql`
    SELECT * FROM categories 
    ORDER BY name ASC
  ` as Promise<Category[]>
}

export async function createCategory(name: string, description: string) {
  const result = await sql`
    INSERT INTO categories (name, description)
    VALUES (${name}, ${description})
    RETURNING *
  `
  return result[0] as Category
}

export async function updateCategory(id: number, name: string, description: string) {
  const result = await sql`
    UPDATE categories 
    SET name = ${name}, description = ${description}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `
  return result[0] as Category
}

export async function deleteCategory(id: number) {
  await sql`DELETE FROM categories WHERE id = ${id}`
}

// Rating queries
export async function getRatingsByStore(storeId: number) {
  return sql`
    SELECT r.*, u.full_name as user_name 
    FROM ratings r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.store_id = ${storeId}
    ORDER BY r.created_at DESC
  ` as Promise<Rating[]>
}

export async function createRating(storeId: number, userId: number, rating: number, comment: string) {
  const result = await sql`
    INSERT INTO ratings (store_id, user_id, rating, comment)
    VALUES (${storeId}, ${userId}, ${rating}, ${comment})
    RETURNING *
  `

  // Update store's average rating
  await updateStoreRating(storeId)

  return result[0] as Rating
}

export async function updateRating(id: number, rating: number, comment: string) {
  const result = await sql`
    UPDATE ratings 
    SET rating = ${rating}, comment = ${comment}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `

  if (result[0]) {
    await updateStoreRating((result[0] as Rating).store_id)
  }

  return result[0] as Rating
}

export async function deleteRating(id: number) {
  const rating = await sql`SELECT store_id FROM ratings WHERE id = ${id}`
  await sql`DELETE FROM ratings WHERE id = ${id}`

  if (rating[0]) {
    await updateStoreRating((rating[0] as { store_id: number }).store_id)
  }
}

async function updateStoreRating(storeId: number) {
  const result = await sql`
    SELECT 
      COALESCE(AVG(rating), 0) as avg_rating,
      COUNT(*) as total
    FROM ratings 
    WHERE store_id = ${storeId}
  `

  const stats = result[0] as { avg_rating: number; total: number }

  await sql`
    UPDATE stores 
    SET 
      average_rating = ${stats.avg_rating},
      total_ratings = ${stats.total}
    WHERE id = ${storeId}
  `
}

// User queries
export async function getAllUsers() {
  return sql`
    SELECT id, email, full_name, role, phone, address, is_active, created_at 
    FROM users 
    ORDER BY created_at DESC
  `
}

export async function updateUserStatus(id: number, isActive: boolean) {
  await sql`
    UPDATE users 
    SET is_active = ${isActive}, updated_at = NOW()
    WHERE id = ${id}
  `
}

export async function updateUserRole(id: number, role: string) {
  await sql`
    UPDATE users 
    SET role = ${role}, updated_at = NOW()
    WHERE id = ${id}
  `
}
