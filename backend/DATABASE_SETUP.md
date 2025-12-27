# Database Setup Guide

Complete guide for setting up the PostgreSQL database with Prisma for LeaseEngageAI.

## 🎯 Quick Setup (5 minutes)

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

This installs:
- `@prisma/client` - Prisma Client for database queries
- `prisma` - Prisma CLI for migrations and schema management

### Step 2: Configure Database Connection

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/leaseengageai?schema=public"
```

**For local PostgreSQL:**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/leaseengageai?schema=public"
```

**For cloud databases (Supabase, Neon, Railway, etc.):**
```env
DATABASE_URL="postgresql://user:pass@host:5432/dbname?schema=public&sslmode=require"
```

### Step 3: Generate Prisma Client

```bash
npm run db:generate
```

This creates TypeScript types and the Prisma Client based on your schema.

### Step 4: Create Database Tables

**Option A: Quick development setup (no migrations)**
```bash
npm run db:push
```

**Option B: Production-ready migrations**
```bash
npm run db:migrate
# Enter a migration name when prompted, e.g., "init"
```

### Step 5: Seed Sample Data

```bash
npm run db:seed
```

This populates your database with:
- 2 sample properties
- 4 floor plans
- 8 objection types
- 6 knowledge items
- Objection-knowledge mappings

## 📊 Database Schema Overview

### Core Entities

| Table | Purpose | Key Fields |
|-------|----------|------------|
| `properties` | Property/community info | name, slug, address, contact |
| `floor_plans` | Available unit types | bedrooms, bathrooms, rent range |
| `knowledge_items` | Knowledge base content | type, title, playbook text |
| `objection_types` | Catalog of objections | code, name, description |
| `objection_knowledge` | Links objections to solutions | junction table |

### Call & Prospect Entities

| Table | Purpose | Key Fields |
|-------|----------|------------|
| `prospects` | Lead information | name, contact, preferences |
| `calls` | Call records | started_at, ended_at, outcome |
| `call_turns` | Individual speaker turns | speaker, text, timestamps |
| `detected_objections` | AI-detected objections | objection_type, confidence |
| `recommendations` | AI suggestions | knowledge_item, suggestion_text |

## 🔗 Key Relationships

```
Property (1) → (many) FloorPlan
Property (1) → (many) KnowledgeItem
Property (1) → (many) Prospect
Property (1) → (many) Call

Prospect (1) → (many) Call
Call (1) → (many) CallTurn
Call (1) → (many) DetectedObjection
Call (1) → (many) Recommendation

ObjectionType (1) → (many) DetectedObjection
ObjectionType (1) → (many) ObjectionKnowledge
KnowledgeItem (1) → (many) ObjectionKnowledge
```

## 💻 Using Prisma in Your Code

### Import Prisma Client

```javascript
import { prisma } from './utils/prisma.js';
```

### Example Queries

**Get all properties with floor plans:**
```javascript
const properties = await prisma.property.findMany({
  include: {
    floorPlans: true,
  },
});
```

**Create a new call:**
```javascript
const call = await prisma.call.create({
  data: {
    propertyId: 'property-uuid',
    prospectId: 'prospect-uuid',
    startedAt: new Date(),
    channel: 'phone',
  },
  include: {
    property: true,
    prospect: true,
  },
});
```

**Find knowledge items for an objection:**
```javascript
const knowledge = await prisma.objectionKnowledge.findMany({
  where: {
    objectionType: {
      code: 'rent_too_high',
    },
    propertyId: propertyId, // or null for global
  },
  include: {
    knowledgeItem: true,
    objectionType: true,
  },
  orderBy: {
    priorityOverride: 'desc',
  },
});
```

**Get call with all relations:**
```javascript
const call = await prisma.call.findUnique({
  where: { id: callId },
  include: {
    property: true,
    prospect: true,
    callTurns: {
      orderBy: { startedAt: 'asc' },
    },
    detectedObjections: {
      include: {
        objectionType: true,
      },
    },
    recommendations: {
      include: {
        knowledgeItem: true,
      },
      orderBy: { position: 'asc' },
    },
  },
});
```

## 🛠️ Available Commands

| Command | When to Use |
|---------|-------------|
| `npm run db:generate` | After schema changes, before using Prisma Client |
| `npm run db:push` | Quick dev updates (no migration files) |
| `npm run db:migrate` | Create versioned migration (production) |
| `npm run db:migrate:deploy` | Apply migrations in production/CI |
| `npm run db:seed` | Populate database with sample data |
| `npm run db:studio` | Open visual database browser |

## 🚀 Production Deployment

### 1. Create Migration

```bash
npm run db:migrate
# Name: "production_init" or similar
```

This creates a file in `prisma/migrations/` that you can version control.

### 2. Deploy Migration

In your production environment:

```bash
npm run db:migrate:deploy
```

This applies all pending migrations safely.

### 3. Environment Variables

Set `DATABASE_URL` in your production environment (Replit Secrets, Vercel, etc.):

```env
DATABASE_URL="postgresql://user:pass@host:5432/db?schema=public&sslmode=require"
```

## 📝 Schema Modifications

### Adding a New Field

1. Edit `prisma/schema.prisma`
2. Run `npm run db:migrate` (or `db:push` for dev)
3. Run `npm run db:generate` to update types

### Example: Adding a field to Property

```prisma
model Property {
  // ... existing fields
  website String? // Add new field
}
```

Then:
```bash
npm run db:migrate
# Name: "add_property_website"
npm run db:generate
```

## 🧪 Testing with Prisma Studio

Visual database browser:

```bash
npm run db:studio
```

Opens at http://localhost:5555 - browse, edit, and query your data visually.

## 🔒 Security Best Practices

1. **Never commit `.env`** - Add to `.gitignore`
2. **Use connection pooling** for production
3. **Enable SSL** for cloud databases (`sslmode=require`)
4. **Use environment variables** for `DATABASE_URL`
5. **Limit database user permissions** - read/write only, no DROP

## 🐛 Troubleshooting

### "Can't reach database server"
- ✅ Check PostgreSQL is running: `pg_isready`
- ✅ Verify `DATABASE_URL` format is correct
- ✅ Check firewall/network settings
- ✅ For cloud DBs, verify IP whitelist

### "Schema is out of sync"
- ✅ Run `npm run db:push` or `npm run db:migrate`
- ✅ Check for pending migrations: `prisma migrate status`

### "Prisma Client not found"
- ✅ Run `npm run db:generate`
- ✅ Check `node_modules/.prisma/client` exists
- ✅ Restart your dev server

### "Migration failed"
- ✅ Check database connection
- ✅ Verify schema syntax: `prisma validate`
- ✅ Review migration SQL in `prisma/migrations/`

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Prisma Migrate Guide](https://www.prisma.io/docs/concepts/components/prisma-migrate)

## ✅ Checklist

- [ ] PostgreSQL database created
- [ ] `DATABASE_URL` set in `.env`
- [ ] Dependencies installed (`npm install`)
- [ ] Prisma Client generated (`npm run db:generate`)
- [ ] Schema pushed/migrated (`npm run db:push` or `db:migrate`)
- [ ] Database seeded (`npm run db:seed`)
- [ ] Prisma Studio tested (`npm run db:studio`)

Once all checked, you're ready to use the database in your application! 🎉

