export class CreateWorkflowDto {
  name: string;
}

export class AddNodeDto {
  title: string;
  instructions?: string;
  type?: string;
  config?: Record<string, any>;
}

export class AddEdgeDto {
  from: string;
  to: string;
  label?: string;
}

