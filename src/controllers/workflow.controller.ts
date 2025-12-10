import { WorkflowService } from "../services/workflow.service";
import { successResponse, errorResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import { CreateWorkflowDto, AddNodeDto, AddEdgeDto } from "../dto/workflow.dto";

export class WorkflowController {
  static async getAll() {
    try {
      const workflows = await WorkflowService.getAll();
      return successResponse({ workflows });
    } catch (error) {
      throw error;
    }
  }

  static async getById(req: Request, params?: Record<string, string>) {
    try {
      const workflow = await WorkflowService.getById(params!.id);
      return successResponse({ workflow });
    } catch (error) {
      throw error;
    }
  }

  static async create(req: Request) {
    try {
      const body = (await req.json()) as CreateWorkflowDto;
      if (!body.name || body.name.trim() === "") {
        throw new Error("Name is required");
      }
      const workflow = await WorkflowService.create(body.name);
      return successResponse({ workflow }, HTTP_STATUS.CREATED);
    } catch (error) {
      throw error;
    }
  }

  static async addNode(req: Request, params?: Record<string, string>) {
    try {
      const body = (await req.json()) as AddNodeDto;
      if (!body.title || body.title.trim() === "") {
        throw new Error("Title is required");
      }
      const node = await WorkflowService.addNode(params!.id, {
        title: body.title,
        instructions: body.instructions,
        type: body.type,
        config: body.config,
      });
      return successResponse({ node }, HTTP_STATUS.CREATED);
    } catch (error) {
      throw error;
    }
  }

  static async addEdge(req: Request, params?: Record<string, string>) {
    try {
      const body = (await req.json()) as AddEdgeDto;
      if (!body.from || !body.to) {
        throw new Error("From and to are required");
      }
      const edge = await WorkflowService.addEdge(params!.id, {
        from: body.from,
        to: body.to,
        label: body.label,
      });
      return successResponse({ edge }, HTTP_STATUS.CREATED);
    } catch (error) {
      throw error;
    }
  }

  static async getNodeSummary(req: Request, params?: Record<string, string>) {
    try {
      const summary = await WorkflowService.getNodeSummary(params!.id, params!.nodeId);
      return successResponse(summary);
    } catch (error) {
      throw error;
    }
  }

  static async delete(req: Request, params?: Record<string, string>) {
    try {
      await WorkflowService.delete(params!.id);
      return successResponse({ success: true });
    } catch (error) {
      throw error;
    }
  }
}

