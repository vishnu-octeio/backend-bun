import { DBOS, ConfiguredInstance } from '@dbos-inc/dbos-sdk';
import { ExecutionService } from "./execution.service";
import { WorkflowService } from "./workflow.service";
import { WhatsappService } from "./whatsapp.service";

export class ExecutionWorkflowRunner extends ConfiguredInstance {
  constructor() {
    super('ExecutionWorkflowRunner');
  }

  @DBOS.step({ retriesAllowed: true, maxAttempts: 3 })
  async startExecutionStep(
    userId: string,
    workflowId: string,
    startNodeId?: string,
  ) {
    return await ExecutionService.create({ userId, workflowId, startNodeId });
  }

  @DBOS.step({ retriesAllowed: true, maxAttempts: 3 })
  async stepExecutionStep(executionId: string, nextNodeId: string) {
    return await ExecutionService.step(executionId, nextNodeId);
  }

  @DBOS.step({ retriesAllowed: true, maxAttempts: 3 })
  async executeNodeAction(
    nodeId: string,
    workflowId: string,
    executionId: string,
  ): Promise<string | undefined> {
    const wf = await WorkflowService.getById(workflowId);
    if (!wf) {
      throw new Error('Workflow not found');
    }

    const node = wf.nodes.find((n) => n.id === nodeId);
    if (!node) {
      throw new Error('Node not found');
    }

    switch (node.title) {
      case 'Send WhatsApp': {
        DBOS.logger.info(
          `Executing WhatsApp action for node ${nodeId} in execution ${executionId}`,
        );
        await WhatsappService.sendText(
          node.instructions || 'WhatsApp step executed',
          undefined,
          { executionId, nodeId },
        );

        // For now, we'll wait for real webhook reply
        // In the future, this could return a simulated reply for testing
        return undefined;
      }

      default:
        DBOS.logger.info(`No special action for node ${nodeId} (${node.title})`);
        return undefined;
    }
  }

  async runFullWorkflow(
    userId: string,
    workflowId: string,
    startNodeId?: string,
  ) {
    let exec = await this.startExecutionStep(userId, workflowId, startNodeId);

    if (exec.currentNodeId) {
      const wf = await WorkflowService.getById(workflowId);
      const outgoing = wf?.edges.filter((e) => e.from === exec.currentNodeId) || [];

      // If the start node has outgoing edges, immediately step to the first node so its
      // WhatsApp message can be sent without waiting for a reply.
      if (outgoing.length) {
        const nextEdge = outgoing[0];
        exec = await this.stepExecutionStep(exec.id, nextEdge.to);
      }

      if (exec.currentNodeId) {
        await this.executeNodeAction(exec.currentNodeId, workflowId, exec.id);
      }
    }

    return exec;
  }

  async advanceExecutionWithReply(executionId: string, reply: string): Promise<void> {
    const exec = await ExecutionService.getById(executionId);
    if (!exec || !exec.currentNodeId) {
      console.log("[ExecutionWorkflowRunner] No current node, nothing to advance.");
      return;
    }

    const wf = await WorkflowService.getById(exec.workflowId);
    if (!wf) {
      console.log("[ExecutionWorkflowRunner] Workflow not found.");
      return;
    }

    const outgoing = wf.edges.filter((e) => e.from === exec.currentNodeId);
    if (!outgoing.length) {
      console.log(
        '[ExecutionWorkflowRunner] No outgoing edges from',
        exec.currentNodeId,
      );
      return;
    }

    const normalizedReply = reply.trim().toLowerCase();
    let nextEdge = outgoing[0];
    const matched = outgoing.find(
      (e) => e.label && e.label.toLowerCase() === normalizedReply,
    );
    if (matched) {
      nextEdge = matched;
    }

    const updatedExec = await this.stepExecutionStep(exec.id, nextEdge.to);
    if (updatedExec.currentNodeId) {
      await this.executeNodeAction(updatedExec.currentNodeId, updatedExec.workflowId, updatedExec.id);
    }
  }

  static async getWorkflowForExecution(workflowId: string) {
    return await WorkflowService.getById(workflowId);
  }
}

// Create singleton instance
export const executionWorkflowRunner = new ExecutionWorkflowRunner();
