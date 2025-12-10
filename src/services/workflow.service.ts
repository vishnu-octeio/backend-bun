import { getDatabase } from "../db/database";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowNode {
  id: string;
  title: string;
  type?: string;
  config?: Record<string, any>;
  instructions?: string;
}

export interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export class WorkflowService {
  private static get db() {
    return getDatabase();
  }

  static async getAll(): Promise<Workflow[]> {
    const workflows = await this.db`SELECT * FROM workflows ORDER BY created_at DESC`;

    return Promise.all(workflows.map((workflow) => this.enrichWorkflow(workflow)));
  }

  static async getById(id: string): Promise<Workflow> {
    const [workflow] = await this.db`SELECT * FROM workflows WHERE id = ${id}`;

    if (!workflow) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Workflow not found");
    }

    return this.enrichWorkflow(workflow);
  }

  static async create(name: string): Promise<Workflow> {
    if (!name || name.trim() === "") {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Name is required");
    }

    const id = crypto.randomUUID();
    const now = new Date();

    await this.db`
      INSERT INTO workflows (id, name, created_at, updated_at) 
      VALUES (${id}, ${name}, ${now}, ${now})
    `;

    return this.getById(id);
  }

  static async addNode(
    workflowId: string,
    data: { title: string; instructions?: string; type?: string; config?: Record<string, any> }
  ): Promise<WorkflowNode> {
    // Verify workflow exists
    await this.getById(workflowId);

    if (!data.title || data.title.trim() === "") {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Title is required");
    }

    const nodeId = crypto.randomUUID();
    await this.db`
      INSERT INTO nodes (id, workflow_id, title, instructions) 
      VALUES (${nodeId}, ${workflowId}, ${data.title}, ${data.instructions || null})
    `;

    return {
      id: nodeId,
      title: data.title,
      type: data.type,
      config: data.config,
      instructions: data.instructions,
    };
  }

  static async addEdge(
    workflowId: string,
    data: { from: string; to: string; label?: string }
  ): Promise<WorkflowEdge> {
    // Verify workflow exists
    await this.getById(workflowId);

    if (!data.from || !data.to) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "From and to are required");
    }

    const edgeId = crypto.randomUUID();
    await this.db`
      INSERT INTO edges (id, workflow_id, from_node_id, to_node_id, label) 
      VALUES (${edgeId}, ${workflowId}, ${data.from}, ${data.to}, ${data.label || null})
    `;

    return {
      id: edgeId,
      from: data.from,
      to: data.to,
      label: data.label,
    };
  }

  static async getNodeSummary(workflowId: string, nodeId: string) {
    const [node] = await this.db`
      SELECT * FROM nodes WHERE id = ${nodeId} AND workflow_id = ${workflowId}
    `;

    if (!node) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Node not found");
    }

    const edges = await this.db`
      SELECT to_node_id FROM edges WHERE workflow_id = ${workflowId} AND from_node_id = ${nodeId}
    `;

    const nextNodeIds = edges.map((e) => e.to_node_id);
    const nextNodes =
      nextNodeIds.length > 0
        ? await this.db`
            SELECT * FROM nodes WHERE id = ANY(${nextNodeIds})
          `
        : [];

    return {
      nextNodes: nextNodes.map((n) => ({
        id: n.id,
        title: n.title,
        type: undefined,
        config: undefined,
        instructions: n.instructions,
      })),
      aheadCount: nextNodeIds.length,
      instructions: node.instructions,
    };
  }

  static async delete(id: string): Promise<void> {
    await this.getById(id);
    await this.db`DELETE FROM workflows WHERE id = ${id}`;
  }

  private static async enrichWorkflow(workflow: any): Promise<Workflow> {
    const nodes = await this.db`
      SELECT * FROM nodes WHERE workflow_id = ${workflow.id}
    `;

    const edges = await this.db`
      SELECT * FROM edges WHERE workflow_id = ${workflow.id}
    `;

    return {
      id: workflow.id,
      name: workflow.name,
      nodes: nodes.map((node) => ({
        id: node.id,
        title: node.title,
        type: undefined,
        config: undefined,
        instructions: node.instructions,
      })),
      edges: edges.map((edge) => ({
        id: edge.id,
        from: edge.from_node_id,
        to: edge.to_node_id,
        label: edge.label,
      })),
      createdAt: workflow.created_at instanceof Date ? workflow.created_at.toISOString() : workflow.created_at,
      updatedAt: workflow.updated_at instanceof Date ? workflow.updated_at.toISOString() : workflow.updated_at,
    };
  }
}
