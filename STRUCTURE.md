# Backend Structure

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.ts                 # Main server entry point
│   ├── app.ts                   # Application initialization
│   │
│   ├── config/                  # Configuration files
│   │   ├── env.ts              # Environment variables
│   │   └── constants.ts        # Application constants
│   │
│   ├── controllers/            # Request handlers (HTTP layer)
│   │   └── workflow.controller.ts
│   │
│   ├── services/               # Business logic layer
│   │   └── workflow.service.ts
│   │
│   ├── models/                 # Data models
│   │   └── BaseModel.ts       # Base model class
│   │
│   ├── routes/                # API routes
│   │   ├── index.ts           # Route registration
│   │   ├── router.ts          # Router implementation
│   │   ├── workflows.ts       # Workflow routes
│   │   ├── contacts.ts
│   │   ├── campaigns.ts
│   │   ├── categories.ts
│   │   ├── executions.ts
│   │   └── chats.ts
│   │
│   ├── middleware/            # Middleware functions
│   │   ├── cors.ts            # CORS handling
│   │   ├── errorHandler.ts    # Error handling
│   │   └── logger.ts          # Request logging
│   │
│   ├── utils/                 # Utility functions
│   │   ├── response.ts        # Response helpers
│   │   ├── validation.ts      # Validation helpers
│   │   └── asyncHandler.ts    # Async handler wrapper
│   │
│   ├── types/                 # TypeScript type definitions
│   │   └── index.ts
│   │
│   └── db/                    # Database related
│       ├── database.ts        # Database setup
│       └── view-data.ts       # Database viewer script
│
├── data/                      # Database files (auto-generated)
│   └── flow360.db
│
├── package.json
├── tsconfig.json
├── README.md
└── STRUCTURE.md
```

## 🏗️ Architecture Layers

### 1. **Routes Layer** (`src/routes/`)
- Defines API endpoints
- Maps HTTP methods to controllers
- Minimal logic - just routing

### 2. **Controllers Layer** (`src/controllers/`)
- Handles HTTP requests/responses
- Validates input
- Calls services
- Returns formatted responses

### 3. **Services Layer** (`src/services/`)
- Contains business logic
- Database operations
- Data transformation
- Error handling

### 4. **Models Layer** (`src/models/`)
- Data models
- Base classes for common operations
- Type definitions

### 5. **Middleware** (`src/middleware/`)
- CORS handling
- Error handling
- Request logging
- Authentication (future)

### 6. **Utils** (`src/utils/`)
- Reusable utility functions
- Response helpers
- Validation helpers

## 🔄 Request Flow

```
Request → Middleware (CORS, Logger) → Router → Controller → Service → Database → Response
```

## 📝 Code Organization Principles

1. **Separation of Concerns**: Each layer has a specific responsibility
2. **Single Responsibility**: Each file/class does one thing well
3. **DRY (Don't Repeat Yourself)**: Reusable utilities and base classes
4. **Type Safety**: TypeScript types throughout
5. **Error Handling**: Centralized error handling middleware

## 🚀 Adding New Features

1. **Create Service** (`src/services/`)
   - Business logic
   - Database operations

2. **Create Controller** (`src/controllers/`)
   - HTTP request handling
   - Call service methods

3. **Create Routes** (`src/routes/`)
   - Define endpoints
   - Map to controller methods

4. **Register Routes** (`src/routes/index.ts`)
   - Add route to main router

## 📦 Key Files

- `src/index.ts` - Server startup
- `src/config/env.ts` - Environment configuration
- `src/middleware/errorHandler.ts` - Error handling
- `src/utils/response.ts` - Response helpers

