import { serve } from "bun";
import { router } from "./routes";
import { initDatabase } from "./db/database";
import { initDBOS } from "./db/database";
import { config } from "./config/env";
import { handleCors, corsHeaders } from "./middleware/cors";
import { errorHandler } from "./middleware/errorHandler";
import { logger } from "./middleware/logger";

// Initialize database (with migrations)
await initDatabase();

// Initialize DBOS durable workflow engine
await initDBOS();

const server = serve({
  port: config.port,
  fetch: async (req: Request) => {
    // Log request
    logger(req);

    // Handle CORS preflight
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    try {
      const response = await router.handle(req);

      // Add CORS headers to response
      const headers = new Headers(response.headers);
      Object.entries(corsHeaders()).forEach(([key, value]) => {
        headers.set(key, value);
      });

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch (error) {
      return errorHandler(error);
    }
  },
});

console.log(`🚀 Backend server running on http://localhost:${config.port}`);
console.log(`📦 Environment: ${config.nodeEnv}`);
console.log(`💾 Database: ${config.database.host}:${config.database.port}/${config.database.name}`);

