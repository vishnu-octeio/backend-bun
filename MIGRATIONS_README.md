# Database Migrations

## Overview

Database migrations are now managed using a custom migration system compatible with Bun and PostgreSQL.

## Migration Files

All migrations are located in `src/db/migrations/`:

1. **1763550108233-InitialSchema.ts** - Creates workflows, workflow_nodes, workflow_edges, and executions tables
2. **1763818117465-CreateChatTables.ts** - Creates chats and messages tables
3. **1763994408452-CreateCampaignTables.ts** - Creates campaigns table
4. **1764174306079-CreateContactTable.ts** - Creates contacts table
5. **1764238132489-CreateCategoryTable.ts** - Creates categories table

## Running Migrations

### Automatic (Recommended)
Migrations run automatically when the server starts:
```bash
bun run dev
```

### Manual
Run migrations manually:
```bash
bun run db:migrate
```

## Migration System

- Migrations are tracked in a `migrations` table
- Each migration runs only once
- Migrations run in order based on timestamp
- Failed migrations stop the process

## Migration Structure

Each migration file exports a class with:
- `up(queryRunner)` - Applies the migration
- `down(queryRunner)` - Reverts the migration

## Notes

- Migrations use PostgreSQL syntax
- Table names match platform-api structure
- Foreign keys are properly set up
- Indexes are created for performance

