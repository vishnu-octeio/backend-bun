import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

// Enum Types
export enum CampaignChannel {
  WA = 'WA',
  Email = 'Email',
}

export enum CampaignType {
  WHATSAPP = 'whatsapp',
  EMAIL = 'email',
}

export enum CampaignStatus {
  DRAFT = 'Draft',
  SCHEDULED = 'Scheduled',
  ACTIVE = 'Active',
  COMPLETED = 'Completed',
}

export enum ApprovalStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

@Entity('campaigns')
export class Campaign {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'campaign_name' })
    campaignName: string;

    @Column('varchar', { length: 255, name: 'business_name' })
    businessName: string;

    @Column('varchar', { length: 255, name: 'user_name' })
    userName: string;

    @Column('varchar', { length: 50, name: 'campaign_type' })
    campaignType: CampaignType;

    @Column('varchar', { length: 50 })
    channel: CampaignChannel;

    @Column('varchar', { length: 50 })
    status: CampaignStatus;

    @Column('varchar', { length: 50, name: 'approval_status' })
    approvalStatus: ApprovalStatus;

    @Column('date', { name: 'start_date' })
    startDate: Date;

    @Column('date', { name: 'end_date' })
    endDate: Date;

    @Column('text', { nullable: true })
    message: string | null;

    @Column('text', { nullable: true })
    subject: string | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}

