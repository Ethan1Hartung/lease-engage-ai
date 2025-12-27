# Prisma Database Setup

This directory contains the Prisma schema and seed data for the LeaseEngageAI PostgreSQL database.

## 📋 Prerequisites

- PostgreSQL database (local or hosted)
- Node.js 18+
- Prisma CLI installed (`npm install` will install it)

## 🚀 Quick Start

### 1. Set up your database connection

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/leaseengageai?schema=public"
```

For production/cloud databases:
```env
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public&sslmode=require"
```

### 2. Generate Prisma Client

```bash
npm run db:generate
```

This creates the TypeScript types and Prisma Client based on your schema.

### 3. Push schema to database (development)

```bash
npm run db:push
```

This creates/updates tables in your database without creating migration files. Use for rapid prototyping.

### 4. Or create a migration (production-ready)

```bash
npm run db:migrate
```

This creates a migration file and applies it. Use for version-controlled schema changes.

### 5. Seed the database

```bash
npm run db:seed
```

This populates the database with sample data:
- 2 properties (Sunset Apartments, Riverside Commons)
- Multiple floor plans
- 8 objection types
- Knowledge items (amenities, policies, objection tips)
- Objection-knowledge mappings

## 📚 Available Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma Client from schema |
| `npm run db:push` | Push schema changes to DB (dev only) |
| `npm run db:migrate` | Create and apply migration |
| `npm run db:migrate:deploy` | Apply pending migrations (production) |
| `npm run db:seed` | Run seed script to populate data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |

## 🗄️ Database Schema

### Core Tables

- **properties** - Property/community information
- **floor_plans** - Available unit types per property
- **knowledge_items** - Knowledge base (policies, SOPs, amenities, tips)
- **objection_types** - Catalog of objection categories
- **objection_knowledge** - Junction table linking objections to knowledge items

### Prospect & Call Tables

- **prospects** - Lead/prospect information
- **calls** - Call records
- **call_turns** - Individual speaker turns in calls
- **detected_objections** - AI-detected objections from calls
- **recommendations** - AI-generated response recommendations

## 🔗 Relationships

```
Property (1) ──→ (many) FloorPlan
Property (1) ──→ (many) KnowledgeItem
Property (1) ──→ (many) Prospect
Property (1) ──→ (many) Call

Prospect (1) ──→ (many) Call
Call (1) ──→ (many) CallTurn
Call (1) ──→ (many) DetectedObjection
Call (1) ──→ (many) Recommendation

ObjectionType (1) ──→ (many) DetectedObjection
ObjectionType (1) ──→ (many) ObjectionKnowledge
KnowledgeItem (1) ──→ (many) ObjectionKnowledge
KnowledgeItem (1) ──→ (many) Recommendation
```

## 📝 Using Prisma Client

Import and use the Prisma client in your code:

```javascript
import { prisma } from './utils/prisma.js';

// Example: Get all properties
const properties = await prisma.property.findMany({
  include: {
    floorPlans: true,
    knowledgeItems: true,
  },
});

// Example: Create a call
const call = await prisma.call.create({
  data: {
    propertyId: 'property-uuid',
    prospectId: 'prospect-uuid',
    startedAt: new Date(),
    channel: 'phone',
  },
});
```

## 🔄 Migrations

For production deployments:

1. **Create migration:**
   ```bash
   npm run db:migrate
   ```
   This creates a migration file in `prisma/migrations/`

2. **Deploy migration:**
   ```bash
   npm run db:migrate:deploy
   ```
   This applies pending migrations (use in CI/CD)

## 🧪 Prisma Studio

Visual database browser:

```bash
npm run db:studio
```

Opens a web interface at http://localhost:5555 to browse and edit data.

## 📦 Seed Data

The seed script (`prisma/seed.js`) creates:

- **Properties:** 2 sample properties
- **Floor Plans:** 4 sample floor plans
- **Objection Types:** 8 common objection types
- **Knowledge Items:** 6 knowledge items (amenities, policies, tips)
- **Mappings:** Objection-to-knowledge relationships

You can modify `prisma/seed.js` to add your own seed data.

## 🔒 Production Considerations

1. **Use migrations, not `db:push`** in production
2. **Set `DATABASE_URL`** as an environment variable (never commit)
3. **Enable connection pooling** for high-traffic apps
4. **Use SSL** for cloud databases (`?sslmode=require`)
5. **Backup regularly** - Prisma doesn't handle backups

## 🐛 Troubleshooting

### "Can't reach database server"
- Check `DATABASE_URL` is correct
- Verify PostgreSQL is running
- Check firewall/network settings

### "Schema is out of sync"
- Run `npm run db:push` or `npm run db:migrate`
- Check for pending migrations

### "Prisma Client not generated"
- Run `npm run db:generate`
- Check `node_modules/.prisma/client` exists

