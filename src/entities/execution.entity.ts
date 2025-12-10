import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('executions')
export class Execution {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'user_id' })
    userId: string;

    @Column('varchar', { length: 255, name: 'workflow_id' })
    workflowId: string;

    @ManyToOne(() => require('./workflow.entity').Workflow, undefined, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'workflow_id' })
    workflow: any;

    @Column('text', { array: true, default: '{}' })
    path: string[];

    @Column('varchar', { length: 255, nullable: true, name: 'current_node_id' })
    currentNodeId: string | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}

