# Store Rating Web Application

A comprehensive full-stack store rating platform built with Next.js, TypeScript, and PostgreSQL (Neon).

## Features

### Multi-Role System

#### 1. System Admin
- Manage users (create, update, delete, activate/deactivate)
- Manage stores (view all stores, delete stores)
- Manage categories (create, update, delete)
- Manage ratings (view all ratings, delete inappropriate ratings)
- Access: `/admin` dashboard

#### 2. Normal User
- Browse stores by category and search
- View detailed store information
- Rate stores (1-5 stars with optional comments)
- View all customer reviews
- Access: `/dashboard` for browsing, `/dashboard/stores/[id]` for details

#### 3. Store Owner
- Create and manage multiple stores
- Update store information (name, description, address, contact details, opening hours)
- View store ratings and statistics
- Toggle store active/inactive status
- Access: `/owner` dashboard

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL via Neon (serverless)
- **Authentication**: JWT with HTTP-only cookies + bcrypt password hashing
- **Styling**: Tailwind CSS v4 with custom design tokens
- **UI Components**: shadcn/ui
- **Form Handling**: React Hook Form patterns
- **Notifications**: Sonner (toast notifications)

## Database Schema

### Users Table
- id, email, password_hash, full_name, role (system_admin | normal_user | store_owner)
- phone, address, is_active, created_at, updated_at

### Stores Table
- id, name, description, address, phone, email, website
- logo_url, category_id, owner_id, opening_hours
- average_rating, total_ratings, is_active, created_at, updated_at

### Categories Table
- id, name, description, created_at, updated_at

### Ratings Table
- id, store_id, user_id, rating (1-5), comment
- created_at, updated_at

## Project Structure

```
/app
  /admin              # System admin dashboard
  /dashboard          # Normal user store browsing
    /stores/[id]      # Store detail and rating page
  /owner              # Store owner management panel
  /login              # Login page
  /register           # Registration page
  /api
    /auth             # Authentication endpoints
    /admin            # Admin API routes
    /owner            # Store owner API routes
    /stores           # Public store endpoints
    /categories       # Category endpoints
/components
  /ui                 # shadcn/ui components
  logout-button.tsx   # Logout component
/lib
  auth.ts             # JWT authentication utilities
  db.ts               # Neon database connection
  queries.ts          # Database query functions
  utils.ts            # Utility functions
```

## Key Features

### Authentication & Authorization
- Secure JWT-based authentication with HTTP-only cookies
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Automatic redirection based on user role after login

### Store Management
- Store owners can manage multiple stores
- Real-time rating calculations
- Category-based organization
- Search functionality
- Active/inactive store status

### Rating System
- 1-5 star ratings
- Optional text comments
- Automatic average rating calculation
- Total ratings count
- User attribution for all reviews

### Admin Controls
- Complete user management
- Category management
- Store oversight
- Rating moderation
- User activation/deactivation

## Environment Variables

Required environment variables (already configured via Neon integration):
- `DATABASE_URL` - Neon PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT token signing

## Getting Started

1. The database is already connected via Neon integration
2. Tables are already created and ready to use
3. Start adding users, categories, and stores through the UI

### Default Routes

- `/` - Homepage with app overview
- `/login` - Sign in (redirects based on role)
- `/register` - Create account (choose Normal User or Store Owner)
- `/admin` - System admin dashboard (requires system_admin role)
- `/dashboard` - User store browser (requires normal_user role)
- `/owner` - Store owner panel (requires store_owner role)

## Security Features

- HTTP-only cookies prevent XSS attacks
- Bcrypt password hashing (10 rounds)
- Role-based route protection
- Server-side session validation
- SQL injection prevention via parameterized queries
- CORS and CSRF protection built into Next.js

## Design System

### Colors
- Primary: Blue accent (oklch-based for consistency)
- Supporting: Neutral grays, yellow for ratings
- Success indicators for positive actions
- Destructive red for delete actions

### Typography
- Font: Geist Sans (primary), Geist Mono (code)
- Responsive sizing with proper line-height
- Text balancing for optimal readability

### Components
- Consistent card-based layouts
- Dialog modals for forms
- Toast notifications for feedback
- Responsive grid layouts
- Mobile-first design approach

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/me` - Get current user

### Public
- `GET /api/stores` - List stores (with filters)
- `GET /api/stores/[id]` - Get store details
- `POST /api/stores/[id]/rate` - Submit rating
- `GET /api/categories` - List categories

### Admin (system_admin only)
- `GET /api/admin/users` - List all users
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/[id]` - Update user
- `DELETE /api/admin/users/[id]` - Delete user
- `GET /api/admin/stores` - List all stores
- `DELETE /api/admin/stores/[id]` - Delete store
- `GET/POST/PUT/DELETE /api/admin/categories` - Manage categories
- `GET/DELETE /api/admin/ratings` - Manage ratings

### Owner (store_owner only)
- `GET /api/owner/stores` - List owner's stores
- `POST /api/owner/stores` - Create store
- `PUT /api/owner/stores/[id]` - Update store
- `DELETE /api/owner/stores/[id]` - Delete store

## Next Steps

1. Create your first system admin user via the register page
2. Add categories for store organization
3. Register store owners and let them add stores
4. Register normal users to browse and rate stores
5. Moderate content and manage the platform as admin

## Notes

- The application uses server-side rendering for optimal performance
- All forms include proper validation and error handling
- Toast notifications provide immediate user feedback
- Mobile-responsive design works on all device sizes
- Dark mode support available via design tokens
