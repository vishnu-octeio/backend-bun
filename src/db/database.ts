import postgres from "postgres";
import { config } from "../config/env";
import { DBOS } from "@dbos-inc/dbos-sdk";

let sql: ReturnType<typeof postgres> | null = null;

export function getDatabase() {
  if (!sql) {
    sql = postgres({
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      username: config.database.user,
      password: config.database.password,
    });
    console.log(`✅ Connected to PostgreSQL: ${config.database.host}:${config.database.port}/${config.database.name}`);
  }
  return sql;
}

export async function initDBOS() {
  // Build database URL for DBOS
  const databaseUrl = process.env.DBOS_SYSTEM_DATABASE_URL 
    || `postgresql://${config.database.user}:${encodeURIComponent(config.database.password)}@${config.database.host}:${config.database.port}/${config.database.name}`;

  DBOS.setConfig({
    name: "flow360-backend",
    systemDatabaseUrl: databaseUrl,
  });
  
  await DBOS.launch();
  console.log('✅ DBOS initialized');
}

export async function initDatabase() {
  const db = getDatabase();

  // Run migrations using TypeORM (same as platform-api)
  try {
    const { runMigrations } = await import("./datasource");
    await runMigrations();
  } catch (error) {
    console.error("Migration error:", error);
    // Continue with basic initialization if migrations fail
  }

  console.log("✅ Database initialized successfully");
}
