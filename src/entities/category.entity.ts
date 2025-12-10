import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

// Enum Types
export enum CategoryChannel {
  WA = 'WA',
  Email = 'Email',
}

@Entity('categories')
export class Category {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'business_name' })
    businessName: string;

    @Column('varchar', { length: 255, name: 'category_name' })
    categoryName: string;

    @Column('varchar', { length: 50 })
    channel: CategoryChannel;

    @Column('varchar', { length: 255, nullable: true })
    account: string | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}

