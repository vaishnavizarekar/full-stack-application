"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LogoutButton } from "@/components/logout-button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Users, StoreIcon, FolderOpen, Star, Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ArrowUpDown } from "lucide-react"

type User = {
  id: number
  email: string
  full_name: string
  role: string
  phone: string
  address: string
  is_active: boolean
  created_at: string
  average_store_rating: number // Added for store owners
  total_stores: number // Added for store owners
}

type Store = {
  id: number
  name: string
  description: string
  address: string
  email: string // Added email field
  phone: string
  average_rating: number
  total_ratings: number
  category_name: string
  owner_name: string
  is_active: boolean
  created_at: string
}

type Category = {
  id: number
  name: string
  description: string
}

type Rating = {
  id: number
  rating: number
  comment: string
  created_at: string
  user_name: string
  store_name: string
}

type Stats = {
  total_users: number
  total_stores: number
  total_ratings: number
}

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [ratings, setRatings] = useState<Rating[]>([])

  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [isStoreDialogOpen, setIsStoreDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const [userFormData, setUserFormData] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "normal_user",
    phone: "",
    address: "",
    is_active: true,
  })

  const [categoryFormData, setCategoryFormData] = useState({
    name: "",
    description: "",
  })

  const [storeFormData, setStoreFormData] = useState({
    name: "",
    description: "",
    address: "",
    email: "",
    phone: "",
    website: "",
    opening_hours: "",
    category_id: "",
    owner_id: "",
  })

  const [storeOwners, setStoreOwners] = useState<User[]>([])

  const [userSort, setUserSort] = useState<{ field: keyof User; direction: "asc" | "desc" }>({
    field: "full_name",
    direction: "asc",
  })
  const [storeSort, setStoreSort] = useState<{ field: keyof Store; direction: "asc" | "desc" }>({
    field: "name",
    direction: "asc",
  })
  const [categorySort, setCategorySort] = useState<{ field: keyof Category; direction: "asc" | "desc" }>({
    field: "name",
    direction: "asc",
  })
  const [ratingSort, setRatingSort] = useState<{ field: keyof Rating; direction: "asc" | "desc" }>({
    field: "created_at",
    direction: "desc",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const [stats, setStats] = useState<Stats>({
    total_users: 0,
    total_stores: 0,
    total_ratings: 0,
  })

  const [userFilter, setUserFilter] = useState("")
  const [storeFilter, setStoreFilter] = useState("")

  useEffect(() => {
    fetchAll()
    fetchStats()
  }, [])

  async function fetchAll() {
    await Promise.all([fetchUsers(), fetchStores(), fetchCategories(), fetchRatings()])
  }

  async function fetchUsers() {
    try {
      const response = await fetch("/api/admin/users")
      const data = await response.json()
      setUsers(data.users)
      setStoreOwners(data.users.filter((u: User) => u.role === "store_owner"))
    } catch (error) {
      toast.error("Failed to load users")
    }
  }

  async function fetchStores() {
    try {
      const response = await fetch("/api/admin/stores")
      const data = await response.json()
      setStores(data.stores)
    } catch (error) {
      toast.error("Failed to load stores")
    }
  }

  async function fetchCategories() {
    try {
      const response = await fetch("/api/categories")
      const data = await response.json()
      setCategories(data.categories)
    } catch (error) {
      toast.error("Failed to load categories")
    }
  }

  async function fetchRatings() {
    try {
      const response = await fetch("/api/admin/ratings")
      const data = await response.json()
      setRatings(data.ratings)
    } catch (error) {
      toast.error("Failed to load ratings")
    }
  }

  async function fetchStats() {
    try {
      const response = await fetch("/api/admin/stats")
      const data = await response.json()
      setStats(data.stats)
    } catch (error) {
      toast.error("Failed to load statistics")
    }
  }

  function openAddUserDialog() {
    setUserFormData({
      email: "",
      password: "",
      full_name: "",
      role: "normal_user",
      phone: "",
      address: "",
      is_active: true,
    })
    setEditingUser(null)
    setIsUserDialogOpen(true)
  }

  function openEditUserDialog(user: User) {
    setUserFormData({
      email: user.email,
      password: "",
      full_name: user.full_name,
      role: user.role,
      phone: user.phone || "",
      address: user.address || "",
      is_active: user.is_active,
    })
    setEditingUser(user)
    setIsUserDialogOpen(true)
  }

  function openAddStoreDialog() {
    setStoreFormData({
      name: "",
      description: "",
      address: "",
      email: "",
      phone: "",
      website: "",
      opening_hours: "",
      category_id: "",
      owner_id: "",
    })
    setIsStoreDialogOpen(true)
  }

  async function handleUserSubmit() {
    if (editingUser) {
      // Update user
      try {
        const response = await fetch(`/api/admin/users/${editingUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: userFormData.full_name,
            phone: userFormData.phone,
            address: userFormData.address,
            is_active: userFormData.is_active,
          }),
        })

        if (!response.ok) throw new Error("Failed to update user")

        toast.success("User updated successfully!")
        setIsUserDialogOpen(false)
        fetchUsers()
      } catch (error) {
        toast.error("Failed to update user")
      }
    } else {
      // Create user
      const newErrors: Record<string, string> = {}

      const emailValidation = validateEmail(userFormData.email)
      if (!emailValidation.valid) newErrors.email = emailValidation.error!

      const passwordValidation = validatePassword(userFormData.password)
      if (!passwordValidation.valid) newErrors.password = passwordValidation.error!

      const nameValidation = validateName(userFormData.full_name)
      if (!nameValidation.valid) newErrors.full_name = nameValidation.error!

      const addressValidation = validateAddress(userFormData.address)
      if (!addressValidation.valid) newErrors.address = addressValidation.error!

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors)
        toast.error("Please fix the validation errors")
        return
      }

      setErrors({})

      try {
        const response = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userFormData),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || "Failed to create user")
        }

        toast.success("User created successfully!")
        setIsUserDialogOpen(false)
        fetchUsers()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to create user")
      }
    }
  }

  async function handleStoreSubmit() {
    const newErrors: Record<string, string> = {}

    if (!storeFormData.name || storeFormData.name.length < 20 || storeFormData.name.length > 60) {
      newErrors.name = "Store name must be between 20 and 60 characters"
    }

    if (!storeFormData.address || storeFormData.address.length > 400) {
      newErrors.address = "Address is required and must not exceed 400 characters"
    }

    if (!storeFormData.category_id) {
      newErrors.category_id = "Category is required"
    }

    if (!storeFormData.owner_id) {
      newErrors.owner_id = "Store owner is required"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error("Please fix the validation errors")
      return
    }

    setErrors({})

    try {
      const response = await fetch("/api/admin/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storeFormData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to create store")
      }

      toast.success("Store created successfully!")
      setIsStoreDialogOpen(false)
      fetchStores()
      fetchStats()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create store")
    }
  }

  async function handleDeleteUser(id: number) {
    if (!confirm("Are you sure you want to delete this user?")) return

    try {
      const response = await fetch(`/api/admin/users/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete user")

      toast.success("User deleted successfully!")
      fetchUsers()
    } catch (error) {
      toast.error("Failed to delete user")
    }
  }

  async function handleDeleteStore(id: number) {
    if (!confirm("Are you sure you want to delete this store?")) return

    try {
      const response = await fetch(`/api/admin/stores/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete store")

      toast.success("Store deleted successfully!")
      fetchStores()
    } catch (error) {
      toast.error("Failed to delete store")
    }
  }

  function openAddCategoryDialog() {
    setCategoryFormData({ name: "", description: "" })
    setEditingCategory(null)
    setIsCategoryDialogOpen(true)
  }

  function openEditCategoryDialog(category: Category) {
    setCategoryFormData({ name: category.name, description: category.description || "" })
    setEditingCategory(category)
    setIsCategoryDialogOpen(true)
  }

  async function handleCategorySubmit() {
    if (!categoryFormData.name) {
      toast.error("Category name is required")
      return
    }

    try {
      const url = editingCategory ? `/api/admin/categories/${editingCategory.id}` : "/api/admin/categories"
      const method = editingCategory ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryFormData),
      })

      if (!response.ok) throw new Error("Failed to save category")

      toast.success(editingCategory ? "Category updated successfully!" : "Category created successfully!")
      setIsCategoryDialogOpen(false)
      fetchCategories()
    } catch (error) {
      toast.error("Failed to save category")
    }
  }

  async function handleDeleteCategory(id: number) {
    if (!confirm("Are you sure you want to delete this category?")) return

    try {
      const response = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete category")

      toast.success("Category deleted successfully!")
      fetchCategories()
    } catch (error) {
      toast.error("Failed to delete category")
    }
  }

  async function handleDeleteRating(id: number) {
    if (!confirm("Are you sure you want to delete this rating?")) return

    try {
      const response = await fetch(`/api/admin/ratings/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete rating")

      toast.success("Rating deleted successfully!")
      fetchRatings()
      fetchStores()
    } catch (error) {
      toast.error("Failed to delete rating")
    }
  }

  function sortUsers(field: keyof User) {
    const direction = userSort.field === field && userSort.direction === "asc" ? "desc" : "asc"
    setUserSort({ field, direction })
    const sorted = [...users].sort((a, b) => {
      const aVal = a[field]
      const bVal = b[field]
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      if (direction === "asc") {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setUsers(sorted)
  }

  function sortStores(field: keyof Store) {
    const direction = storeSort.field === field && storeSort.direction === "asc" ? "desc" : "asc"
    setStoreSort({ field, direction })
    const sorted = [...stores].sort((a, b) => {
      const aVal = a[field]
      const bVal = b[field]
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      if (direction === "asc") {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setStores(sorted)
  }

  function sortCategories(field: keyof Category) {
    const direction = categorySort.field === field && categorySort.direction === "asc" ? "desc" : "asc"
    setCategorySort({ field, direction })
    const sorted = [...categories].sort((a, b) => {
      const aVal = a[field]
      const bVal = b[field]
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      if (direction === "asc") {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setCategories(sorted)
  }

  function sortRatings(field: keyof Rating) {
    const direction = ratingSort.field === field && ratingSort.direction === "asc" ? "desc" : "asc"
    setRatingSort({ field, direction })
    const sorted = [...ratings].sort((a, b) => {
      const aVal = a[field]
      const bVal = b[field]
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      if (direction === "asc") {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setRatings(sorted)
  }

  function validateEmail(email: string): { valid: boolean; error?: string } {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return { valid: false, error: "Invalid email format" }
    }
    return { valid: true }
  }

  function validatePassword(password: string): { valid: boolean; error?: string } {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/
    if (!passwordRegex.test(password)) {
      return { valid: false, error: "Password must be 8-16 characters, include 1 uppercase, 1 special character" }
    }
    return { valid: true }
  }

  function validateName(name: string): { valid: boolean; error?: string } {
    if (name.length < 20 || name.length > 60) {
      return { valid: false, error: "Full name must be between 20 and 60 characters" }
    }
    return { valid: true }
  }

  function validateAddress(address: string): { valid: boolean; error?: string } {
    if (address.length > 400) {
      return { valid: false, error: "Address must be 400 characters or less" }
    }
    return { valid: true }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(userFilter.toLowerCase()) ||
      user.email.toLowerCase().includes(userFilter.toLowerCase()) ||
      (user.address && user.address.toLowerCase().includes(userFilter.toLowerCase())) ||
      user.role.toLowerCase().includes(userFilter.toLowerCase()),
  )

  const filteredStores = stores.filter(
    (store) =>
      store.name.toLowerCase().includes(storeFilter.toLowerCase()) ||
      store.address.toLowerCase().includes(storeFilter.toLowerCase()) ||
      store.owner_name.toLowerCase().includes(storeFilter.toLowerCase()) ||
      store.email.toLowerCase().includes(storeFilter.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">Admin Dashboard</span>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">System Management</h1>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_users}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
              <StoreIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_stores}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Ratings</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_ratings}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="stores">
              <StoreIcon className="h-4 w-4 mr-2" />
              Stores
            </TabsTrigger>
            <TabsTrigger value="categories">
              <FolderOpen className="h-4 w-4 mr-2" />
              Categories
            </TabsTrigger>
            <TabsTrigger value="ratings">
              <Star className="h-4 w-4 mr-2" />
              Ratings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Users ({filteredUsers.length})</h2>
              <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddUserDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingUser ? "Edit User" : "Add New User"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={userFormData.email}
                        onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                        disabled={!!editingUser}
                      />
                      {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                    </div>
                    {!editingUser && (
                      <div>
                        <Label htmlFor="password">Password (8-16 chars, 1 uppercase, 1 special char)</Label>
                        <Input
                          id="password"
                          type="password"
                          value={userFormData.password}
                          onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                        />
                        {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
                      </div>
                    )}
                    <div>
                      <Label htmlFor="full_name">Full Name (20-60 characters)</Label>
                      <Input
                        id="full_name"
                        value={userFormData.full_name}
                        onChange={(e) => setUserFormData({ ...userFormData, full_name: e.target.value })}
                        minLength={20}
                        maxLength={60}
                      />
                      {errors.full_name && <p className="text-sm text-red-600">{errors.full_name}</p>}
                    </div>
                    {!editingUser && (
                      <div>
                        <Label htmlFor="role">Role</Label>
                        <Select
                          value={userFormData.role}
                          onValueChange={(value) => setUserFormData({ ...userFormData, role: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="normal_user">Normal User</SelectItem>
                            <SelectItem value="store_owner">Store Owner</SelectItem>
                            <SelectItem value="system_admin">System Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={userFormData.phone}
                        onChange={(e) => setUserFormData({ ...userFormData, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">Address (max 400 characters)</Label>
                      <Input
                        id="address"
                        value={userFormData.address}
                        onChange={(e) => setUserFormData({ ...userFormData, address: e.target.value })}
                        maxLength={400}
                      />
                      {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
                    </div>
                    {editingUser && (
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_active"
                          checked={userFormData.is_active}
                          onCheckedChange={(checked) => setUserFormData({ ...userFormData, is_active: checked })}
                        />
                        <Label htmlFor="is_active">Active</Label>
                      </div>
                    )}
                    <Button onClick={handleUserSubmit} className="w-full">
                      {editingUser ? "Update User" : "Create User"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex gap-4 items-center mb-4">
              <Input
                placeholder="Filter by name, email, address, or role..."
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="max-w-md"
              />
              <div className="flex gap-2 text-sm font-medium">
                <Button variant="ghost" size="sm" onClick={() => sortUsers("full_name")} className="gap-1">
                  Name <ArrowUpDown className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => sortUsers("email")} className="gap-1">
                  Email <ArrowUpDown className="h-3 w-3" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              {filteredUsers.map((user) => (
                <Card key={user.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-base">
                      <span>{user.full_name}</span>
                      {!user.is_active && <span className="text-xs bg-gray-200 px-2 py-1 rounded">Inactive</span>}
                    </CardTitle>
                    <CardDescription>{user.email}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm mb-4">
                      <div>
                        <span className="font-medium">Role:</span>{" "}
                        <span className="capitalize">{user.role.replace("_", " ")}</span>
                      </div>
                      {user.address && (
                        <div>
                          <span className="font-medium">Address:</span> {user.address}
                        </div>
                      )}
                      {user.phone && (
                        <div>
                          <span className="font-medium">Phone:</span> {user.phone}
                        </div>
                      )}
                      {user.role === "store_owner" && user.total_stores > 0 && (
                        <div className="flex items-center gap-2 bg-yellow-50 px-3 py-2 rounded mt-2">
                          <Star className="h-4 w-4 text-yellow-600 fill-yellow-600" />
                          <span>
                            <span className="font-medium">Store Rating:</span> {user.average_store_rating.toFixed(1)} (
                            {user.total_stores} store{user.total_stores !== 1 ? "s" : ""})
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-gray-500">
                        Joined {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEditUserDialog(user)} className="flex-1">
                        <Pencil className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDeleteUser(user.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stores" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Stores ({filteredStores.length})</h2>
              <Dialog open={isStoreDialogOpen} onOpenChange={setIsStoreDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddStoreDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Store
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Store</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="store_name">Store Name (20-60 characters)</Label>
                      <Input
                        id="store_name"
                        value={storeFormData.name}
                        onChange={(e) => setStoreFormData({ ...storeFormData, name: e.target.value })}
                        minLength={20}
                        maxLength={60}
                        placeholder="Enter store name (minimum 20 characters)"
                      />
                      {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                    </div>
                    <div>
                      <Label htmlFor="store_description">Description</Label>
                      <Textarea
                        id="store_description"
                        value={storeFormData.description}
                        onChange={(e) => setStoreFormData({ ...storeFormData, description: e.target.value })}
                        rows={3}
                        placeholder="Enter store description"
                      />
                    </div>
                    <div>
                      <Label htmlFor="store_address">Address (max 400 characters)</Label>
                      <Input
                        id="store_address"
                        value={storeFormData.address}
                        onChange={(e) => setStoreFormData({ ...storeFormData, address: e.target.value })}
                        maxLength={400}
                        placeholder="Enter store address"
                      />
                      {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
                    </div>
                    <div>
                      <Label htmlFor="store_email">Email (Optional)</Label>
                      <Input
                        id="store_email"
                        type="email"
                        value={storeFormData.email}
                        onChange={(e) => setStoreFormData({ ...storeFormData, email: e.target.value })}
                        placeholder="store@example.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="store_phone">Phone (Optional)</Label>
                      <Input
                        id="store_phone"
                        value={storeFormData.phone}
                        onChange={(e) => setStoreFormData({ ...storeFormData, phone: e.target.value })}
                        placeholder="+1234567890"
                      />
                    </div>
                    <div>
                      <Label htmlFor="store_website">Website (Optional)</Label>
                      <Input
                        id="store_website"
                        value={storeFormData.website}
                        onChange={(e) => setStoreFormData({ ...storeFormData, website: e.target.value })}
                        placeholder="https://example.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="store_hours">Opening Hours (Optional)</Label>
                      <Input
                        id="store_hours"
                        value={storeFormData.opening_hours}
                        onChange={(e) => setStoreFormData({ ...storeFormData, opening_hours: e.target.value })}
                        placeholder="Mon-Fri: 9AM-6PM"
                      />
                    </div>
                    <div>
                      <Label htmlFor="store_category">Category</Label>
                      <Select
                        value={storeFormData.category_id}
                        onValueChange={(value) => setStoreFormData({ ...storeFormData, category_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.category_id && <p className="text-sm text-red-600">{errors.category_id}</p>}
                    </div>
                    <div>
                      <Label htmlFor="store_owner">Store Owner</Label>
                      <Select
                        value={storeFormData.owner_id}
                        onValueChange={(value) => setStoreFormData({ ...storeFormData, owner_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a store owner" />
                        </SelectTrigger>
                        <SelectContent>
                          {storeOwners.map((owner) => (
                            <SelectItem key={owner.id} value={owner.id.toString()}>
                              {owner.full_name} ({owner.email})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.owner_id && <p className="text-sm text-red-600">{errors.owner_id}</p>}
                    </div>
                    <Button onClick={handleStoreSubmit} className="w-full">
                      Create Store
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex gap-4 items-center mb-4">
              <Input
                placeholder="Filter by name, address, owner, or email..."
                value={storeFilter}
                onChange={(e) => setStoreFilter(e.target.value)}
                className="max-w-md"
              />
              <div className="flex gap-2 text-sm font-medium">
                <Button variant="ghost" size="sm" onClick={() => sortStores("name")} className="gap-1">
                  Name <ArrowUpDown className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => sortStores("average_rating")} className="gap-1">
                  Rating <ArrowUpDown className="h-3 w-3" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              {filteredStores.map((store) => (
                <Card key={store.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-base">
                      <span>{store.name}</span>
                      <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded text-sm">
                        <Star className="h-3 w-3 text-yellow-600 fill-yellow-600" />
                        {store.average_rating.toFixed(1)}
                      </div>
                    </CardTitle>
                    <CardDescription>{store.category_name}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm mb-4">
                      <div>
                        <span className="font-medium">Owner:</span> {store.owner_name}
                      </div>
                      {store.email && (
                        <div>
                          <span className="font-medium">Email:</span> {store.email}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Address:</span> {store.address}
                      </div>
                      <div>
                        <span className="font-medium">Ratings:</span> {store.total_ratings}
                      </div>
                      <div className="text-xs text-gray-500">
                        Created {new Date(store.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleDeleteStore(store.id)} className="w-full">
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Categories ({categories.length})</h2>
              <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddCategoryDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="category_name">Name</Label>
                      <Input
                        id="category_name"
                        value={categoryFormData.name}
                        onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="category_description">Description</Label>
                      <Textarea
                        id="category_description"
                        value={categoryFormData.description}
                        onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <Button onClick={handleCategorySubmit} className="w-full">
                      {editingCategory ? "Update Category" : "Create Category"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex gap-2 mb-4 text-sm font-medium">
              <Button variant="ghost" size="sm" onClick={() => sortCategories("name")} className="gap-1">
                Name <ArrowUpDown className="h-3 w-3" />
              </Button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <Card key={category.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{category.name}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditCategoryDialog(category)}
                        className="flex-1"
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDeleteCategory(category.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="ratings" className="space-y-4">
            <h2 className="text-2xl font-semibold">Recent Ratings ({ratings.length})</h2>

            <div className="flex gap-2 mb-4 text-sm font-medium">
              <Button variant="ghost" size="sm" onClick={() => sortRatings("rating")} className="gap-1">
                Rating <ArrowUpDown className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => sortRatings("user_name")} className="gap-1">
                User <ArrowUpDown className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => sortRatings("store_name")} className="gap-1">
                Store <ArrowUpDown className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => sortRatings("created_at")} className="gap-1">
                Date <ArrowUpDown className="h-3 w-3" />
              </Button>
            </div>

            <div className="space-y-3">
              {ratings.map((rating) => (
                <Card key={rating.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="font-medium">{rating.user_name}</div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: rating.rating }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 text-yellow-600 fill-yellow-600" />
                            ))}
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-1">
                          <span className="font-medium">Store:</span> {rating.store_name}
                        </div>
                        {rating.comment && <p className="text-sm text-gray-700 mb-2">{rating.comment}</p>}
                        <div className="text-xs text-gray-500">{new Date(rating.created_at).toLocaleDateString()}</div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => handleDeleteRating(rating.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
