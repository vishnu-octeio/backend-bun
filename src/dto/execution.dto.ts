export class StartExecutionDto {
    userId: string;
    workflowId: string;
    startNodeId?: string;
}

export class StepExecutionDto {
    nextNodeId: string;
}

