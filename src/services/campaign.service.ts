import { getDatabase } from "../db/database";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

export interface Campaign {
  id: string;
  campaignName: string;
  businessName: string;
  userName: string;
  channel: "WA" | "Email";
  campaignType: "whatsapp" | "email";
  status: "Draft" | "Scheduled" | "Active" | "Completed";
  approvalStatus: "Pending" | "Approved" | "Rejected";
  startDate: string;
  endDate: string;
  message: string | null;
  subject: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignListQuery {
  channel?: "WA" | "Email";
  status?: "Draft" | "Scheduled" | "Active" | "Completed";
  approvalStatus?: "Pending" | "Approved" | "Rejected";
  search?: string;
  page?: number;
  limit?: number;
}

export interface CampaignStats {
  total: number;
  active: number;
  scheduled: number;
  completed: number;
  draft: number;
  pendingApproval: number;
  approved: number;
}

export class CampaignService {
  private static get db() {
    return getDatabase();
  }

  static async getAll(query: CampaignListQuery = {}): Promise<{ campaigns: Campaign[]; total: number; page?: number; limit?: number }> {
    const { channel, status, approvalStatus, search, page = 1, limit = 10 } = query;

    // Build WHERE conditions
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (channel) {
      conditions.push(`channel = $${paramIndex++}`);
      params.push(channel);
    }
    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }
    if (approvalStatus) {
      conditions.push(`approval_status = $${paramIndex++}`);
      params.push(approvalStatus);
    }
    if (search) {
      conditions.push(`(campaign_name ILIKE $${paramIndex++} OR business_name ILIKE $${paramIndex++} OR user_name ILIKE $${paramIndex++})`);
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Get total count
    const countResult = await this.db.unsafe(`SELECT COUNT(*) as total FROM campaigns ${whereClause}`, params);
    const total = Number(countResult[0]?.total || 0);

    // Get paginated results
    const offset = (page - 1) * limit;
    const campaigns = await this.db.unsafe(
      `SELECT * FROM campaigns ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return {
      campaigns: campaigns.map((c) => this.mapCampaign(c)),
      total,
      page,
      limit,
    };
  }

  static async getStats(): Promise<CampaignStats> {
    const [totalResult] = await this.db`SELECT COUNT(*) as total FROM campaigns`;
    const [activeResult] = await this.db`SELECT COUNT(*) as total FROM campaigns WHERE status = 'Active'`;
    const [scheduledResult] = await this.db`SELECT COUNT(*) as total FROM campaigns WHERE status = 'Scheduled'`;
    const [completedResult] = await this.db`SELECT COUNT(*) as total FROM campaigns WHERE status = 'Completed'`;
    const [draftResult] = await this.db`SELECT COUNT(*) as total FROM campaigns WHERE status = 'Draft'`;
    const [pendingResult] = await this.db`SELECT COUNT(*) as total FROM campaigns WHERE approval_status = 'Pending'`;
    const [approvedResult] = await this.db`SELECT COUNT(*) as total FROM campaigns WHERE approval_status = 'Approved'`;

    return {
      total: Number(totalResult?.total || 0),
      active: Number(activeResult?.total || 0),
      scheduled: Number(scheduledResult?.total || 0),
      completed: Number(completedResult?.total || 0),
      draft: Number(draftResult?.total || 0),
      pendingApproval: Number(pendingResult?.total || 0),
      approved: Number(approvedResult?.total || 0),
    };
  }

  static async getById(id: string): Promise<Campaign> {
    const [campaign] = await this.db`SELECT * FROM campaigns WHERE id = ${id}`;
    if (!campaign) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Campaign not found");
    }
    return this.mapCampaign(campaign);
  }

  static async create(data: {
    campaignName: string;
    businessName: string;
    userName: string;
    campaignType: "whatsapp" | "email";
    channel: "WA" | "Email";
    startDate: string;
    endDate: string;
    message?: string;
    subject?: string;
  }): Promise<Campaign> {
    if (!data.campaignName || !data.businessName || !data.userName || !data.campaignType || !data.channel || !data.startDate || !data.endDate) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "campaignName, businessName, userName, campaignType, channel, startDate, and endDate are required");
    }

    if (data.campaignType === "whatsapp" && !data.message) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "message is required for WhatsApp campaigns");
    }

    if (data.campaignType === "email" && !data.subject) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "subject is required for Email campaigns");
    }

    const id = crypto.randomUUID();
    const now = new Date();

    await this.db`
      INSERT INTO campaigns (
        id, campaign_name, business_name, user_name, channel, campaign_type,
        status, approval_status, start_date, end_date, message, subject, created_at, updated_at
      ) VALUES (
        ${id}, ${data.campaignName}, ${data.businessName}, ${data.userName}, 
        ${data.channel}, ${data.campaignType},
        ${'Draft'}, ${'Pending'},
        ${data.startDate}, ${data.endDate}, ${data.message || null}, 
        ${data.subject || null}, ${now}, ${now}
      )
    `;

    return this.getById(id);
  }

  static async update(id: string, data: Partial<Campaign>): Promise<Campaign> {
    await this.getById(id);

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.campaignName !== undefined) {
      updates.push(`campaign_name = $${paramIndex++}`);
      values.push(data.campaignName);
    }
    if (data.businessName !== undefined) {
      updates.push(`business_name = $${paramIndex++}`);
      values.push(data.businessName);
    }
    if (data.userName !== undefined) {
      updates.push(`user_name = $${paramIndex++}`);
      values.push(data.userName);
    }
    if (data.campaignType !== undefined) {
      updates.push(`campaign_type = $${paramIndex++}`);
      values.push(data.campaignType);
    }
    if (data.channel !== undefined) {
      updates.push(`channel = $${paramIndex++}`);
      values.push(data.channel);
    }
    if (data.startDate !== undefined) {
      updates.push(`start_date = $${paramIndex++}`);
      values.push(data.startDate);
    }
    if (data.endDate !== undefined) {
      updates.push(`end_date = $${paramIndex++}`);
      values.push(data.endDate);
    }
    if (data.message !== undefined) {
      updates.push(`message = $${paramIndex++}`);
      values.push(data.message || null);
    }
    if (data.subject !== undefined) {
      updates.push(`subject = $${paramIndex++}`);
      values.push(data.subject || null);
    }
    if (data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      values.push(data.status);
    }
    if (data.approvalStatus !== undefined) {
      updates.push(`approval_status = $${paramIndex++}`);
      values.push(data.approvalStatus);
    }

    if (updates.length === 0) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "No fields to update");
    }

    updates.push(`updated_at = $${paramIndex++}`);
    values.push(new Date());
    values.push(id);

    await this.db.unsafe(
      `UPDATE campaigns SET ${updates.join(", ")} WHERE id = $${paramIndex}`,
      values
    );

    return this.getById(id);
  }

  static async delete(id: string): Promise<void> {
    await this.getById(id);
    await this.db`DELETE FROM campaigns WHERE id = ${id}`;
  }

  static async updateStatus(id: string, status: "Draft" | "Scheduled" | "Active" | "Completed"): Promise<Campaign> {
    await this.getById(id);
    await this.db`
      UPDATE campaigns SET status = ${status}, updated_at = ${new Date()} WHERE id = ${id}
    `;
    return this.getById(id);
  }

  static async updateApprovalStatus(id: string, approvalStatus: "Pending" | "Approved" | "Rejected"): Promise<Campaign> {
    await this.getById(id);
    await this.db`
      UPDATE campaigns SET approval_status = ${approvalStatus}, updated_at = ${new Date()} WHERE id = ${id}
    `;
    return this.getById(id);
  }

  private static mapCampaign(c: any): Campaign {
    return {
      id: c.id,
      campaignName: c.campaign_name,
      businessName: c.business_name,
      userName: c.user_name,
      channel: c.channel,
      campaignType: c.campaign_type,
      status: c.status,
      approvalStatus: c.approval_status,
      startDate: typeof c.start_date === "string" ? c.start_date : c.start_date?.toISOString().split("T")[0] || "",
      endDate: typeof c.end_date === "string" ? c.end_date : c.end_date?.toISOString().split("T")[0] || "",
      message: c.message,
      subject: c.subject,
      createdAt: c.created_at instanceof Date ? c.created_at.toISOString() : c.created_at,
      updatedAt: c.updated_at instanceof Date ? c.updated_at.toISOString() : c.updated_at,
    };
  }
}
