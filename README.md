# Flow360 Backend

Bun-based backend server for Flow360 application.

## Features

- ✅ RESTful API for all frontend services
- ✅ SQLite database with better-sqlite3
- ✅ TypeScript support
- ✅ CORS enabled
- ✅ All API endpoints implemented:
  - Workflows
  - Contacts
  - Campaigns
  - Categories
  - Executions
  - Chats

## Prerequisites

- [Bun](https://bun.sh) installed (version 1.0+)

## Installation

```bash
cd backend
bun install
```

## Running the Server

### Development Mode (with hot reload)
```bash
bun run dev
```

### Production Mode
```bash
bun run start
```

The server will start on `http://localhost:3000` by default.

You can change the port by setting the `PORT` environment variable:
```bash
PORT=4000 bun run dev
```

## Database

The database is automatically initialized on first run. SQLite database file is stored in `backend/data/flow360.db`.

### Database Schema

- **workflows** - Workflow definitions
- **workflow_nodes** - Nodes in workflows
- **workflow_edges** - Edges connecting nodes
- **contacts** - Contact information
- **categories** - Contact categories
- **campaigns** - Marketing campaigns
- **executions** - Workflow executions
- **chats** - Chat conversations
- **messages** - Chat messages

## API Endpoints

### Workflows
- `GET /workflows` - List all workflows
- `GET /workflows/:id` - Get workflow by ID
- `POST /workflows` - Create workflow
- `POST /workflows/:id/nodes` - Add node to workflow
- `POST /workflows/:id/edges` - Add edge to workflow
- `GET /workflows/:id/nodes/:nodeId/summary` - Get node summary
- `DELETE /workflows/:id` - Delete workflow

### Contacts
- `GET /contacts` - List contacts (with filters)
- `GET /contacts/:id` - Get contact by ID
- `POST /contacts` - Create contact
- `PUT /contacts/:id` - Update contact
- `DELETE /contacts/:id` - Delete contact
- `POST /contacts/upload` - Bulk upload contacts
- `GET /contacts/category/:categoryId` - Get contacts by category

### Campaigns
- `GET /campaigns` - List campaigns (with filters)
- `GET /campaigns/stats` - Get campaign statistics
- `GET /campaigns/:id` - Get campaign by ID
- `POST /campaigns` - Create campaign
- `PUT /campaigns/:id` - Update campaign
- `DELETE /campaigns/:id` - Delete campaign
- `PATCH /campaigns/:id/status` - Update campaign status
- `PATCH /campaigns/:id/approval` - Update approval status

### Categories
- `GET /categories` - List all categories
- `GET /categories/:id` - Get category by ID
- `POST /categories` - Create category
- `PUT /categories/:id` - Update category
- `DELETE /categories/:id` - Delete category
- `GET /categories/:id/contacts/download` - Download contacts from category

### Executions
- `POST /executions` - Start execution
- `POST /executions/dbos-run` - Run execution with DBOS
- `POST /executions/:id/step` - Step execution
- `GET /executions/:id` - Get execution by ID

### Chats
- `GET /chats` - List all chats
- `GET /chats/:id` - Get chat by ID
- `POST /chats` - Create chat
- `GET /chats/:id/messages` - Get messages for chat
- `POST /chats/:id/messages` - Send message

### Health Check
- `GET /health` - Health check endpoint

## Environment Variables

- `PORT` - Server port (default: 3000)

## Project Structure

```
backend/
├── src/
│   ├── index.ts          # Main server file
│   ├── db/
│   │   └── database.ts   # Database initialization
│   └── routes/
│       ├── index.ts      # Route registration
│       ├── router.ts     # Router implementation
│       ├── workflows.ts  # Workflow routes
│       ├── contacts.ts   # Contact routes
│       ├── campaigns.ts  # Campaign routes
│       ├── categories.ts # Category routes
│       ├── executions.ts # Execution routes
│       └── chats.ts      # Chat routes
├── data/                 # Database files (auto-created)
├── package.json
├── tsconfig.json
└── README.md
```

## Development

The backend uses Bun's native TypeScript support, so no compilation step is needed. Just run `bun run dev` and start coding!

## Notes

- All timestamps are stored as ISO strings
- UUIDs are generated using Node's `crypto.randomUUID()`
- CORS is enabled for all origins (adjust in production)
- Database uses WAL mode for better concurrency

