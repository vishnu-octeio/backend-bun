import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

// Enum Types
export enum ContactChannel {
  WA = 'WA',
  Email = 'Email',
}

export enum ContactStatus {
  Active = 'Active',
  Inactive = 'Inactive',
}

@Entity('contacts')
export class Contact {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'business_name' })
    businessName: string;

    @Column('varchar', { length: 255 })
    name: string;

    @Column('varchar', { length: 50 })
    channel: ContactChannel;

    @Column('varchar', { length: 255, nullable: true, name: 'category_id' })
    categoryId: string | null;

    @Column('timestamptz', { nullable: true, name: 'last_interact_time' })
    lastInteractTime: Date | null;

    @Column('varchar', { length: 50, nullable: true, name: 'phone_number' })
    phoneNumber: string | null;

    @Column('varchar', { length: 255, nullable: true })
    email: string | null;

    @Column('varchar', { length: 50, nullable: true })
    status: ContactStatus | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}

