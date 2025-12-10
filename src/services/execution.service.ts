import { getDatabase } from "../db/database";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

export interface Execution {
  id: string;
  userId: string;
  workflowId: string;
  path: string[];
  currentNodeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export class ExecutionService {
  private static get db() {
    return getDatabase();
  }

  static async create(data: { userId: string; workflowId: string; startNodeId?: string }): Promise<Execution> {
    if (!data.userId || !data.workflowId) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "userId and workflowId are required");
    }

    // Verify workflow exists
    const workflow = await this.db`SELECT id FROM workflows WHERE id = ${data.workflowId}`;
    if (!workflow[0]) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Workflow not found");
    }

    const id = crypto.randomUUID();
    const now = new Date();
    const path: string[] = data.startNodeId ? [data.startNodeId] : [];

    await this.db`
      INSERT INTO executions (id, user_id, workflow_id, path, current_node_id, created_at, updated_at)
      VALUES (${id}, ${data.userId}, ${data.workflowId}, ${path}, ${data.startNodeId || null}, ${now}, ${now})
    `;

    return this.getById(id);
  }

  static async step(id: string, nextNodeId: string): Promise<Execution> {
    const execution = await this.getById(id);

    const path = [...execution.path, nextNodeId];
    const now = new Date();

    await this.db`
      UPDATE executions
      SET path = ${path}, current_node_id = ${nextNodeId}, updated_at = ${now}
      WHERE id = ${id}
    `;

    return this.getById(id);
  }

  static async getById(id: string): Promise<Execution> {
    const rows = await this.db`SELECT * FROM executions WHERE id = ${id}`;
    const execution = rows[0] as any;
    if (!execution) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Execution not found");
    }

    return {
      id: execution.id,
      userId: execution.user_id,
      workflowId: execution.workflow_id,
      path: Array.isArray(execution.path) ? execution.path : JSON.parse(execution.path ?? "[]"),
      currentNodeId: execution.current_node_id,
      createdAt: execution.created_at instanceof Date ? execution.created_at.toISOString() : execution.created_at,
      updatedAt: execution.updated_at instanceof Date ? execution.updated_at.toISOString() : execution.updated_at,
    };
  }

  static async findLatestByWhatsAppId(waId: string): Promise<Execution | null> {
    // Convention: user_id stored as "<user>|<waId>"
    const pattern = `%|${waId}`;
    const rows = await this.db`
      SELECT * FROM executions
      WHERE user_id LIKE ${pattern}
      ORDER BY created_at DESC
      LIMIT 1
    `;
    if (!rows[0]) return null;
    const exec = rows[0] as any;
    return {
      id: exec.id,
      userId: exec.user_id,
      workflowId: exec.workflow_id,
      path: Array.isArray(exec.path) ? exec.path : JSON.parse(exec.path ?? "[]"),
      currentNodeId: exec.current_node_id,
      createdAt: exec.created_at instanceof Date ? exec.created_at.toISOString() : exec.created_at,
      updatedAt: exec.updated_at instanceof Date ? exec.updated_at.toISOString() : exec.updated_at,
    };
  }
}
