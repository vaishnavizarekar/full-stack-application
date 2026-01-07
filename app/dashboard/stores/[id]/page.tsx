"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Star, MapPin, Phone, Mail, Globe, Clock, ArrowLeft } from "lucide-react"
import { toast } from "sonner"

type Store = {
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
}

type Rating = {
  id: number
  rating: number
  comment: string
  created_at: string
  user_name: string
}

type UserRating = {
  rating: number
  comment: string
}

export default function StoreDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [store, setStore] = useState<Store | null>(null)
  const [ratings, setRatings] = useState<Rating[]>([])
  const [userRating, setUserRating] = useState<UserRating | null>(null)
  const [selectedRating, setSelectedRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchStoreDetails()
  }, [id])

  async function fetchStoreDetails() {
    try {
      const response = await fetch(`/api/stores/${id}`)
      const data = await response.json()
      setStore(data.store)
      setRatings(data.ratings)

      if (data.userRating) {
        setUserRating(data.userRating)
        setSelectedRating(data.userRating.rating)
        setComment(data.userRating.comment || "")
      }
    } catch (error) {
      toast.error("Failed to load store details")
    }
  }

  async function handleSubmitRating() {
    if (selectedRating === 0) {
      toast.error("Please select a rating")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/stores/${id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: selectedRating, comment }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit rating")
      }

      toast.success(userRating ? "Rating updated successfully!" : "Rating submitted successfully!")
      fetchStoreDetails()
    } catch (error) {
      toast.error("Failed to submit rating")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl mb-2">{store.name}</CardTitle>
                <CardDescription className="text-base">{store.category_name}</CardDescription>
              </div>
              <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-lg">
                <Star className="h-6 w-6 text-yellow-600 fill-yellow-600" />
                <div>
                  <div className="text-2xl font-bold">
                    {store.average_rating > 0 ? store.average_rating.toFixed(1) : "N/A"}
                  </div>
                  <div className="text-xs text-gray-500">{store.total_ratings} ratings</div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700">{store.description}</p>

            <div className="grid md:grid-cols-2 gap-4 pt-4">
              {store.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Address</div>
                    <div className="text-sm text-gray-600">{store.address}</div>
                  </div>
                </div>
              )}
              {store.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Phone</div>
                    <div className="text-sm text-gray-600">{store.phone}</div>
                  </div>
                </div>
              )}
              {store.email && (
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Email</div>
                    <div className="text-sm text-gray-600">{store.email}</div>
                  </div>
                </div>
              )}
              {store.website && (
                <div className="flex items-start gap-3">
                  <Globe className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Website</div>
                    <a
                      href={store.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      {store.website}
                    </a>
                  </div>
                </div>
              )}
              {store.opening_hours && (
                <div className="flex items-start gap-3 md:col-span-2">
                  <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Opening Hours</div>
                    <div className="text-sm text-gray-600 whitespace-pre-line">{store.opening_hours}</div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{userRating ? "Update Your Rating" : "Rate This Store"}</CardTitle>
            <CardDescription>
              {userRating ? "Modify your previous rating" : "Share your experience with the community"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium mb-2">Your Rating</div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setSelectedRating(rating)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        rating <= selectedRating ? "text-yellow-600 fill-yellow-600" : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-sm font-medium mb-2">Comment (Optional)</div>
              <Textarea
                placeholder="Share your thoughts about this store..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />
            </div>
            <Button onClick={handleSubmitRating} disabled={isSubmitting || selectedRating === 0}>
              {isSubmitting ? "Submitting..." : userRating ? "Update Rating" : "Submit Rating"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer Reviews</CardTitle>
            <CardDescription>{ratings.length} reviews</CardDescription>
          </CardHeader>
          <CardContent>
            {ratings.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No reviews yet. Be the first to rate this store!</p>
            ) : (
              <div className="space-y-4">
                {ratings.map((rating) => (
                  <div key={rating.id} className="border-b pb-4 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium">{rating.user_name}</div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: rating.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 text-yellow-600 fill-yellow-600" />
                        ))}
                      </div>
                    </div>
                    {rating.comment && <p className="text-sm text-gray-600 mb-1">{rating.comment}</p>}
                    <p className="text-xs text-gray-400">{new Date(rating.created_at).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
