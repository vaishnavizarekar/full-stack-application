"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LogoutButton } from "@/components/logout-button"
import { Store, Star, Plus, Pencil, Trash2, Users, TrendingUp, Settings } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { validateStoreName, validateStoreAddress } from "@/lib/validation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

type StoreType = {
  id: number
  name: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  opening_hours: string
  average_rating: number
  total_ratings: number
  category_name: string
  category_id: number
  is_active: boolean
}

type Category = {
  id: number
  name: string
}

type RatingType = {
  id: number
  store_name: string
  user_name: string
  user_email: string
  rating: number
  comment: string
  created_at: string
}

export default function OwnerDashboardPage() {
  const [stores, setStores] = useState<StoreType[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingStore, setEditingStore] = useState<StoreType | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    opening_hours: "",
    category_id: "",
    is_active: true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [ratings, setRatings] = useState<RatingType[]>([])
  const [stats, setStats] = useState({
    total_stores: 0,
    overall_average_rating: 0,
    total_ratings: 0,
  })

  useEffect(() => {
    fetchCategories()
    fetchStores()
    fetchRatings()
    fetchStats()
  }, [])

  async function fetchCategories() {
    try {
      const response = await fetch("/api/categories")
      const data = await response.json()
      setCategories(data.categories)
    } catch (error) {
      toast.error("Failed to load categories")
    }
  }

  async function fetchStores() {
    try {
      const response = await fetch("/api/owner/stores")
      const data = await response.json()
      setStores(data.stores)
    } catch (error) {
      toast.error("Failed to load stores")
    }
  }

  async function fetchRatings() {
    try {
      const response = await fetch("/api/owner/ratings")
      const data = await response.json()
      setRatings(data.ratings)
    } catch (error) {
      toast.error("Failed to load ratings")
    }
  }

  async function fetchStats() {
    try {
      const response = await fetch("/api/owner/stats")
      const data = await response.json()
      setStats(data.stats)
    } catch (error) {
      toast.error("Failed to load statistics")
    }
  }

  function openAddDialog() {
    setFormData({
      name: "",
      description: "",
      address: "",
      phone: "",
      email: "",
      website: "",
      opening_hours: "",
      category_id: "",
      is_active: true,
    })
    setEditingStore(null)
    setIsAddDialogOpen(true)
  }

  function openEditDialog(store: StoreType) {
    setFormData({
      name: store.name,
      description: store.description || "",
      address: store.address,
      phone: store.phone || "",
      email: store.email || "",
      website: store.website || "",
      opening_hours: store.opening_hours || "",
      category_id: store.category_id.toString(),
      is_active: store.is_active,
    })
    setEditingStore(store)
    setIsAddDialogOpen(true)
  }

  async function handleSubmit() {
    const newErrors: Record<string, string> = {}

    const nameValidation = validateStoreName(formData.name)
    if (!nameValidation.valid) newErrors.name = nameValidation.error!

    const addressValidation = validateStoreAddress(formData.address)
    if (!addressValidation.valid) newErrors.address = addressValidation.error!

    if (!formData.category_id) {
      newErrors.category_id = "Category is required"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error("Please fix the validation errors")
      return
    }

    setErrors({})

    try {
      const url = editingStore ? `/api/owner/stores/${editingStore.id}` : "/api/owner/stores"
      const method = editingStore ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          category_id: Number.parseInt(formData.category_id),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to save store")
      }

      toast.success(editingStore ? "Store updated successfully!" : "Store created successfully!")
      setIsAddDialogOpen(false)
      fetchStores()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save store")
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this store?")) return

    try {
      const response = await fetch(`/api/owner/stores/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete store")

      toast.success("Store deleted successfully!")
      fetchStores()
    } catch (error) {
      toast.error("Failed to delete store")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Store className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">Store Owner Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/owner/settings">
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </Link>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_stores}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.overall_average_rating.toFixed(1)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Ratings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_ratings}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="stores" className="space-y-6">
          <TabsList>
            <TabsTrigger value="stores">My Stores</TabsTrigger>
            <TabsTrigger value="ratings">Customer Ratings</TabsTrigger>
          </TabsList>

          <TabsContent value="stores" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">My Stores</h1>
                <p className="text-gray-600">Manage your store information and view ratings</p>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Store
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingStore ? "Edit Store" : "Add New Store"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Store Name (20-60 characters) *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        minLength={20}
                        maxLength={60}
                      />
                      {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={formData.category_id}
                        onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.category_id && <p className="text-sm text-red-600 mt-1">{errors.category_id}</p>}
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">Address (max 400 characters) *</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        maxLength={400}
                      />
                      {errors.address && <p className="text-sm text-red-600 mt-1">{errors.address}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="opening_hours">Opening Hours</Label>
                      <Textarea
                        id="opening_hours"
                        placeholder="Mon-Fri: 9AM-5PM&#10;Sat-Sun: 10AM-4PM"
                        value={formData.opening_hours}
                        onChange={(e) => setFormData({ ...formData, opening_hours: e.target.value })}
                        rows={3}
                      />
                    </div>
                    {editingStore && (
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_active"
                          checked={formData.is_active}
                          onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                        />
                        <Label htmlFor="is_active">Store is active</Label>
                      </div>
                    )}
                    <div className="flex gap-3 pt-4">
                      <Button onClick={handleSubmit} className="flex-1">
                        {editingStore ? "Update Store" : "Create Store"}
                      </Button>
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {stores.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Store className="h-16 w-16 text-gray-400 mb-4" />
                  <p className="text-gray-500 mb-4">You haven't added any stores yet</p>
                  <Button onClick={openAddDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Store
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {stores.map((store) => (
                  <Card key={store.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            {store.name}
                            {!store.is_active && (
                              <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">Inactive</span>
                            )}
                          </CardTitle>
                          <CardDescription>{store.category_name}</CardDescription>
                        </div>
                        <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded">
                          <Star className="h-4 w-4 text-yellow-600 fill-yellow-600" />
                          <span className="text-sm font-semibold">
                            {store.average_rating > 0 ? store.average_rating.toFixed(1) : "N/A"}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{store.description}</p>
                      <div className="space-y-2 text-sm text-gray-700 mb-4">
                        <div>
                          <span className="font-medium">Address:</span> {store.address}
                        </div>
                        {store.phone && (
                          <div>
                            <span className="font-medium">Phone:</span> {store.phone}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Total Ratings:</span> {store.total_ratings}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(store)} className="flex-1">
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDelete(store.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ratings" className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">Customer Ratings</h2>
              <p className="text-gray-600">View all ratings submitted by users for your stores</p>
            </div>

            {ratings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-16 w-16 text-gray-400 mb-4" />
                  <p className="text-gray-500">No ratings yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {ratings.map((rating) => (
                  <Card key={rating.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{rating.store_name}</CardTitle>
                          <CardDescription>
                            by {rating.user_name} ({rating.user_email})
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded">
                          <Star className="h-4 w-4 text-yellow-600 fill-yellow-600" />
                          <span className="font-semibold">{rating.rating}</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {rating.comment && <p className="text-gray-700 mb-2">{rating.comment}</p>}
                      <p className="text-sm text-gray-500">
                        {new Date(rating.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
