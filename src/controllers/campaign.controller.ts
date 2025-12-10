import { CampaignService } from "../services/campaign.service";
import { successResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import {
  CreateCampaignDto,
  UpdateCampaignDto,
  UpdateCampaignStatusDto,
  UpdateApprovalStatusDto,
  CampaignListQueryDto,
} from "../dto/campaign.dto";

export class CampaignController {
  static async getAll(req: Request) {
    const url = new URL(req.url);
    const query: CampaignListQueryDto = {
      channel: url.searchParams.get("channel") as any,
      status: url.searchParams.get("status") as any,
      approvalStatus: url.searchParams.get("approvalStatus") as any,
      search: url.searchParams.get("search") || undefined,
      page: parseInt(url.searchParams.get("page") || "1"),
      limit: parseInt(url.searchParams.get("limit") || "10"),
    };
    const result = await CampaignService.getAll(query);
    return successResponse(result);
  }

  static async getStats() {
    const stats = await CampaignService.getStats();
    return successResponse(stats);
  }

  static async getById(req: Request, params?: Record<string, string>) {
    const campaign = await CampaignService.getById(params!.id);
    return successResponse({ campaign });
  }

  static async create(req: Request) {
    const body = (await req.json()) as CreateCampaignDto;
    const campaign = await CampaignService.create({
      ...body,
      message: body.message ?? undefined,
      subject: body.subject ?? undefined,
    });
    return successResponse({ campaign }, HTTP_STATUS.CREATED);
  }

  static async update(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as UpdateCampaignDto;
    const campaign = await CampaignService.update(params!.id, body);
    return successResponse({ campaign });
  }

  static async delete(req: Request, params?: Record<string, string>) {
    await CampaignService.delete(params!.id);
    return successResponse({ message: "Campaign deleted", id: params!.id });
  }

  static async updateStatus(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as UpdateCampaignStatusDto;
    const campaign = await CampaignService.updateStatus(params!.id, body.status);
    return successResponse({ campaign });
  }

  static async updateApprovalStatus(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as UpdateApprovalStatusDto;
    const campaign = await CampaignService.updateApprovalStatus(params!.id, body.approvalStatus);
    return successResponse({ campaign });
  }
}
