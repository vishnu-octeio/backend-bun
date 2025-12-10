import { ExecutionService } from "../services/execution.service";
import { executionWorkflowRunner } from "../services/execution.workflow";
import { successResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import { StartExecutionDto, StepExecutionDto } from "../dto/execution.dto";

export class ExecutionController {
  static async create(req: Request) {
    const body = (await req.json()) as StartExecutionDto;
    if (!body.userId || !body.workflowId) {
      throw new Error("userId and workflowId are required");
    }
    const execution = await ExecutionService.create({
      userId: body.userId,
      workflowId: body.workflowId,
      startNodeId: body.startNodeId,
    });
    return successResponse({ execution }, HTTP_STATUS.CREATED);
  }

  static async dbosRun(req: Request) {
    // Use DBOS workflow runner for durable execution
    const body = (await req.json()) as StartExecutionDto;
    if (!body.userId || !body.workflowId) {
      throw new Error("userId and workflowId are required");
    }
    const execution = await executionWorkflowRunner.runFullWorkflow(
      body.userId,
      body.workflowId,
      body.startNodeId,
    );
    return successResponse({ execution }, HTTP_STATUS.CREATED);
  }

  static async step(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as StepExecutionDto;
    if (!body.nextNodeId) {
      throw new Error("nextNodeId is required");
    }
    const execution = await ExecutionService.step(params!.id, body.nextNodeId);
    return successResponse({ execution });
  }

  static async getById(req: Request, params?: Record<string, string>) {
    const execution = await ExecutionService.getById(params!.id);
    return successResponse({ execution });
  }
}
