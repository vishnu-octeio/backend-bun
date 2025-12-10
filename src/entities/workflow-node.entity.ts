import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity('nodes')
export class WorkflowNode {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'workflow_id' })
    workflowId: string;

    @ManyToOne(() => require('./workflow.entity').Workflow, (workflow: any) => workflow.nodes, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'workflow_id' })
    workflow: any;

    @Column('varchar', { length: 255 })
    title: string;

    @Column('text', { nullable: true })
    instructions: string | null;
}

