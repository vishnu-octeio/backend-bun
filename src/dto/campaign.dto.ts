import { CampaignType, CampaignChannel, CampaignStatus, ApprovalStatus } from '../entities/campaign.entity';

export class CreateCampaignDto {
  campaignName: string;
  businessName: string;
  userName: string;
  campaignType: CampaignType;
  channel: CampaignChannel;
  status?: CampaignStatus; // Optional, default DRAFT
  approvalStatus?: ApprovalStatus; // Optional, default PENDING
  startDate: string;
  endDate: string;
  message?: string | null;
  subject?: string | null;
}

export class UpdateCampaignDto {
  campaignName?: string;
  businessName?: string;
  userName?: string;
  campaignType?: CampaignType;
  channel?: CampaignChannel;
  status?: CampaignStatus;
  approvalStatus?: ApprovalStatus;
  startDate?: string;
  endDate?: string;
  message?: string | null;
  subject?: string | null;
}

export class UpdateCampaignStatusDto {
  status: CampaignStatus;
}

export class UpdateApprovalStatusDto {
  approvalStatus: ApprovalStatus;
}

export class CampaignListQueryDto {
  channel?: CampaignChannel;
  status?: CampaignStatus;
  approvalStatus?: ApprovalStatus;
  search?: string;
  page?: number;
  limit?: number;
}

