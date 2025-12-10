# Database Information

## Database Location

**Database Name:** `flow360.db`  
**Location:** `backend/data/flow360.db`

Full path: `C:\Users\vishnu\work\octeio\flow360\backend\data\flow360.db`

## Database Files

When you run the server, SQLite creates these files:
- `flow360.db` - Main database file
- `flow360.db-shm` - Shared memory file (WAL mode)
- `flow360.db-wal` - Write-Ahead Log file (WAL mode)

## How to View Database Data

### Option 1: Using SQLite Command Line (Recommended)

```bash
# Install SQLite (if not installed)
# Download from: https://www.sqlite.org/download.html

# View database
cd backend/data
sqlite3 flow360.db

# Then run SQL commands:
.tables                    # List all tables
SELECT * FROM workflows;   # View workflows
SELECT * FROM contacts;    # View contacts
SELECT * FROM campaigns;   # View campaigns
SELECT * FROM categories;  # View categories
SELECT * FROM chats;       # View chats
SELECT * FROM messages;    # View messages
SELECT * FROM executions;  # View executions

# Exit
.quit
```

### Option 2: Using DB Browser for SQLite (GUI Tool)

1. Download DB Browser for SQLite: https://sqlitebrowser.org/
2. Open the tool
3. Click "Open Database"
4. Navigate to: `backend/data/flow360.db`
5. Browse tables and data visually

### Option 3: Using VS Code Extension

1. Install "SQLite Viewer" extension in VS Code
2. Right-click on `backend/data/flow360.db`
3. Select "Open Database"
4. View tables and run queries

### Option 4: Using Bun REPL

```bash
cd backend
bun

# In Bun REPL:
const { Database } = require("bun:sqlite");
const db = new Database("./data/flow360.db");
db.query("SELECT * FROM workflows").all();
```

## Database Schema

The database contains these tables:
- `workflows` - Workflow definitions
- `workflow_nodes` - Nodes in workflows
- `workflow_edges` - Edges connecting nodes
- `contacts` - Contact information
- `categories` - Contact categories
- `campaigns` - Marketing campaigns
- `executions` - Workflow executions
- `chats` - Chat conversations
- `messages` - Chat messages

## Quick Check Data via API

You can also check data via the API:

```bash
# Health check
curl http://localhost:3000/health

# Get all workflows
curl http://localhost:3000/workflows

# Get all contacts
curl http://localhost:3000/contacts

# Get all campaigns
curl http://localhost:3000/campaigns
```

