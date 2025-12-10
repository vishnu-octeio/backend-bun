import "reflect-metadata";
import { DataSource } from 'typeorm';
import { config } from '../config/env';
import { Workflow } from '../entities/workflow.entity';
import { WorkflowNode } from '../entities/workflow-node.entity';
import { WorkflowEdge } from '../entities/workflow-edge.entity';
import { Execution } from '../entities/execution.entity';
import { Chat } from '../entities/chat.entity';
import { Message } from '../entities/message.entity';
import { Campaign } from '../entities/campaign.entity';
import { Contact } from '../entities/contact.entity';
import { Category } from '../entities/category.entity';

// Database configuration for TypeORM
export const dbConfig = {
    type: 'postgres' as const,
    host: config.database.host,
    port: config.database.port,
    username: config.database.user,
    password: config.database.password,
    database: config.database.name,
    synchronize: false, // Never use synchronize in production
    logging: config.nodeEnv === 'development',
};

export const AppDataSource = new DataSource({
  ...dbConfig,
  entities: [
    Workflow,
    WorkflowNode,
    WorkflowEdge,
    Execution,
    Chat,
    Message,
    Campaign,
    Contact,
    Category,
  ],
  migrations: ['src/db/migrations/*.ts'],
  migrationsTableName: 'migrations',
  migrationsRun: false,
  synchronize: false,
});

// Run migrations function
export async function runMigrations() {
  try {
    console.log("🔄 Running database migrations with TypeORM...");
    
    // Initialize DataSource
    await AppDataSource.initialize();
    console.log("✅ DataSource initialized");

    // Run migrations
    const migrations = await AppDataSource.runMigrations();
    
    if (migrations.length === 0) {
      console.log("⏭️  No new migrations to run");
    } else {
      console.log(`✅ Ran ${migrations.length} migration(s):`);
      migrations.forEach((migration) => {
        console.log(`   - ${migration.name}`);
      });
    }

    await AppDataSource.destroy();
    console.log("✅ All migrations completed");
  } catch (error) {
    console.error("❌ Migration failed:", error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    throw error;
  }
}

// Run migrations if called directly
if (import.meta.main) {
  runMigrations()
    .then(() => {
      console.log("🎉 Migration process completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Migration failed:", error);
      process.exit(1);
    });
}

// Export for TypeORM CLI
export default AppDataSource;
