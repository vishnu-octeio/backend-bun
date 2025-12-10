import { Entity, Column, PrimaryColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('workflows')
export class Workflow {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255 })
    name: string;

    @OneToMany(() => require('./workflow-node.entity').WorkflowNode, (node: any) => node.workflow, { cascade: true })
    nodes: any[];

    @OneToMany(() => require('./workflow-edge.entity').WorkflowEdge, (edge: any) => edge.workflow, { cascade: true })
    edges: any[];

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}

