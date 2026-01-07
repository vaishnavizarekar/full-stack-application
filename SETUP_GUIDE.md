# Setup Guide - Store Rating Application

## Initial Setup Steps

### 1. Create System Admin Account

The first account you create should be a System Admin to manage the platform.

**Option A: Via Register Page**
1. Go to `/register`
2. Fill in the form but do NOT select a role (admins can't self-register)
3. After registering as a normal user, manually update the database

**Option B: Direct Database Creation (Recommended)**

Run this SQL script to create an admin account:

```sql
INSERT INTO users (email, password_hash, full_name, role, is_active)
VALUES (
  'admin@example.com',
  '$2a$10$YourBcryptHashHere',  -- You'll need to generate this
  'System Administrator',
  'system_admin',
  true
);
```

To generate a password hash, you can use the register endpoint or use Node.js:

```javascript
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('your-secure-password', 10);
console.log(hash);
```

### 2. Set Up Categories

As System Admin:
1. Log in at `/login` with admin credentials
2. Navigate to the Categories tab
3. Add categories for store organization, examples:
   - Restaurants
   - Retail Shops
   - Services
   - Electronics
   - Fashion
   - Grocery
   - Health & Beauty
   - Automotive

### 3. Create Test Data (Optional)

For testing purposes, you can create:

**Test Store Owner:**
```sql
INSERT INTO users (email, password_hash, full_name, role, phone, is_active)
VALUES (
  'owner@example.com',
  '[bcrypt-hash]',
  'John Store Owner',
  'store_owner',
  '+1234567890',
  true
);
```

**Test Normal User:**
```sql
INSERT INTO users (email, password_hash, full_name, role, is_active)
VALUES (
  'user@example.com',
  '[bcrypt-hash]',
  'Jane User',
  'normal_user',
  true
);
```

### 4. Environment Variables

The following environment variables are already configured via Neon integration:

- `DATABASE_URL` - PostgreSQL connection
- `POSTGRES_*` - Additional connection params
- `JWT_SECRET` - For JWT signing (set in Vercel env vars)

Make sure `JWT_SECRET` is set in your environment. If not set, it will use a default (not recommended for production).

## User Workflows

### System Admin Workflow
1. Log in → Auto-redirect to `/admin`
2. Create and manage categories first
3. Monitor users, stores, and ratings
4. Moderate inappropriate content
5. Activate/deactivate users as needed

### Store Owner Workflow
1. Register as "Store Owner" at `/register`
2. Log in → Auto-redirect to `/owner`
3. Click "Add Store" to create first store
4. Fill in all store details (name, description, address, hours, etc.)
5. View ratings and manage store information
6. Can create multiple stores

### Normal User Workflow
1. Register as "Normal User" at `/register`
2. Log in → Auto-redirect to `/dashboard`
3. Browse stores by category or search
4. Click "View Details" on any store
5. Submit ratings (1-5 stars) with optional comments
6. Read other customer reviews

## Database Management

### View All Tables
```sql
-- Users
SELECT * FROM users ORDER BY created_at DESC;

-- Stores
SELECT s.*, c.name as category_name
FROM stores s
LEFT JOIN categories c ON s.category_id = c.id
ORDER BY s.created_at DESC;

-- Categories
SELECT * FROM categories ORDER BY name;

-- Ratings
SELECT r.*, u.full_name as user_name, s.name as store_name
FROM ratings r
JOIN users u ON r.user_id = u.id
JOIN stores s ON r.store_id = s.id
ORDER BY r.created_at DESC;
```

### Common Queries

**Find stores without ratings:**
```sql
SELECT * FROM stores WHERE total_ratings = 0;
```

**Top-rated stores:**
```sql
SELECT * FROM stores 
WHERE total_ratings > 0 
ORDER BY average_rating DESC, total_ratings DESC 
LIMIT 10;
```

**User activity:**
```sql
SELECT u.full_name, COUNT(r.id) as total_ratings
FROM users u
LEFT JOIN ratings r ON u.id = r.user_id
WHERE u.role = 'normal_user'
GROUP BY u.id, u.full_name
ORDER BY total_ratings DESC;
```

## Testing the Application

### Test Flow

1. **Admin Setup**
   - Create admin account
   - Add 3-5 categories
   - Create 1-2 test users (owner and normal user)

2. **Store Creation**
   - Log in as store owner
   - Create 2-3 test stores in different categories
   - Verify stores appear with 0 ratings initially

3. **User Interaction**
   - Log in as normal user
   - Browse stores by category
   - Search for stores
   - Click into store details
   - Submit 2-3 ratings with comments

4. **Admin Moderation**
   - Log back in as admin
   - Verify stores show updated ratings
   - Check ratings tab
   - Test user activation/deactivation

## Troubleshooting

### Issue: Can't log in
- Check if user `is_active = true`
- Verify password hash is correct
- Check JWT_SECRET is set

### Issue: Stores not showing
- Verify `is_active = true` for stores
- Check category_id exists in categories table
- Ensure owner_id matches a valid user

### Issue: Ratings not updating
- Check rating value is between 1-5
- Verify user_id and store_id are valid
- Check if triggers are updating average_rating

### Issue: Permission errors
- Verify user role is correct
- Check if accessing correct dashboard route
- Ensure session cookie is set

## Production Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to a secure random string
- [ ] Create real system admin account
- [ ] Remove test data
- [ ] Set up proper categories
- [ ] Configure email notifications (if needed)
- [ ] Set up monitoring and logging
- [ ] Test all user roles thoroughly
- [ ] Verify mobile responsiveness
- [ ] Check accessibility features
- [ ] Set up backup strategy for database
- [ ] Configure rate limiting for APIs
- [ ] Add content moderation policies
- [ ] Set up error tracking (e.g., Sentry)

## Support

For issues or questions:
1. Check this guide first
2. Review the main README.md
3. Check the code comments in `/lib/queries.ts` and `/lib/auth.ts`
4. Verify database schema matches expectations
