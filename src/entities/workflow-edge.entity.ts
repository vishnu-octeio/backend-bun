import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity('edges')
export class WorkflowEdge {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'workflow_id' })
    workflowId: string;

    @ManyToOne(() => require('./workflow.entity').Workflow, (workflow: any) => workflow.edges, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'workflow_id' })
    workflow: any;

    @Column('varchar', { length: 255, name: 'from_node_id' })
    from: string;

    @ManyToOne(() => require('./workflow-node.entity').WorkflowNode, undefined, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'from_node_id' })
    fromNode: any;

    @Column('varchar', { length: 255, name: 'to_node_id' })
    to: string;

    @ManyToOne(() => require('./workflow-node.entity').WorkflowNode, undefined, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'to_node_id' })
    toNode: any;

    @Column('varchar', { length: 255, nullable: true })
    label: string | null;
}

