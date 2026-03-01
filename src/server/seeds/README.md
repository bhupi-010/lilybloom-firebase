# Database Seeding

This directory contains the database seeding script for the e-commerce platform.

## Running the Seeder

```bash
# From the server directory
npm run seed
```

## What Gets Created

The seeder creates the following basic data:

### Users (default admin / superadmin) — same for dev and prod

| Role         | Email                  | Password     |
|-------------|------------------------|--------------|
| **Superadmin** | `superadmin@bhupi.com` | `password123` |
| **Admin**      | `admin@bhupi.com`      | `password123` |
| **User**       | `user@bhupi.com`       | `password123` |

**Use these to sign in** at `/sign-in` (Superadmin/Admin for dashboard). Optional env overrides: `SUPERADMIN_EMAIL`, `ADMIN_EMAIL`, `USER_EMAIL`, `SEED_DEFAULT_PASSWORD`, `SUPERADMIN_NAME`, `ADMIN_NAME`, `USER_NAME`.

### Categories (flower bouquet ecommerce)

- **Bouquets** — Handcrafted fresh flower bouquets
- **Fresh Flowers** — Single stems and arrangements
- **Dried & Preserved** — Long-lasting dried flowers
- **Occasion Bouquets** — Birthdays, anniversaries, sympathy, etc.
- **Gift Add-ons** — Cards, vases, extras

### Attributes

- **Size**: Small, Medium, Large
- **Color**: Red, Pink, White, Yellow, Lavender, Orange, Blue, Green, Black
- **Occasion**: Birthday, Anniversary, Sympathy, Get Well, Thank You, Congratulations

### Products

- **Classic Red Rose Bouquet**, **Lilybloom Mixed Bouquet**, **Sunshine Yellow Bouquet**, **Lavender Dream Bouquet**, **Birthday Celebration Bouquet**, **White Lily Sympathy Bouquet**, **Dried Lavender Bundle**, **Dried Rose & Eucalyptus Set** — each with size/color/occasion variants

## 🖼️ Images

The seeder creates basic data without images. The frontend automatically generates beautiful placeholder images:

### **User Avatars**
- Generated automatically with user initials and random background colors
- Clean, professional look with user's first and last name initials

### **Product Images**
- Generated automatically with product name initials
- Random background colors for visual variety
- Consistent sizing and styling

### **How It Works**
- Frontend detects missing or invalid images
- Automatically generates SVG placeholders with:
  - Random background colors (Indigo, Emerald, Blue, Amber, Red, Violet, Cyan, Lime)
  - Product/user initials in white text
  - Professional styling and consistent sizing

## Notes

- The seeder uses `upsert` operations, so it's safe to run multiple times
- All users have the same password for simplicity
- The seeder is designed to be minimal and basic for development purposes
- Frontend automatically generates placeholder images when needed
