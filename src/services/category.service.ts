import { getDatabase } from "../db/database";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

export interface Category {
  id: string;
  businessName: string;
  categoryName: string;
  channel: "WA" | "Email";
  account?: string | null;
  createdAt: string;
  updatedAt: string;
}

export class CategoryService {
  private static get db() {
    return getDatabase();
  }

  static async getAll(query?: { channel?: "WA" | "Email"; search?: string; page?: number; limit?: number }): Promise<{ categories: Category[]; total: number; page?: number; limit?: number }> {
    const { channel, search, page = 1, limit = 10 } = query || {};

    // Build WHERE conditions
    let whereParts: string[] = [];
    if (channel) {
      whereParts.push(`channel = ${this.db(channel)}`);
    }
    if (search) {
      const searchTerm = `%${search}%`;
      whereParts.push(`(business_name ILIKE ${this.db(searchTerm)} OR category_name ILIKE ${this.db(searchTerm)})`);
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

    // Get total count
    const countResult = await this.db.unsafe(`SELECT COUNT(*) as total FROM categories ${whereClause}`);
    const total = Number(countResult[0]?.total || 0);

    // Get paginated results
    const offset = (page - 1) * limit;
    const categories = await this.db.unsafe(
      `SELECT * FROM categories ${whereClause} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`
    );

    return {
      categories: categories.map((c) => this.mapCategory(c)),
      total,
      page,
      limit,
    };
  }

  static async getById(id: string): Promise<Category> {
    const [category] = await this.db`SELECT * FROM categories WHERE id = ${id}`;
    if (!category) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Category not found");
    }
    return this.mapCategory(category);
  }

  static async create(data: { businessName: string; categoryName: string; channel: "WA" | "Email"; account?: string }): Promise<Category> {
    if (!data.categoryName || !data.channel || !data.businessName) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "businessName, categoryName and channel are required");
    }

    const id = crypto.randomUUID();
    const now = new Date();

    await this.db`
      INSERT INTO categories (id, business_name, category_name, channel, account, created_at, updated_at) 
      VALUES (${id}, ${data.businessName}, ${data.categoryName}, ${data.channel}, ${data.account || null}, ${now}, ${now})
    `;

    return this.getById(id);
  }

  static async update(id: string, data: Partial<Category>): Promise<Category> {
    await this.getById(id);

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.businessName !== undefined) {
      updates.push(`business_name = $${paramIndex++}`);
      values.push(data.businessName);
    }
    if (data.categoryName !== undefined) {
      updates.push(`category_name = $${paramIndex++}`);
      values.push(data.categoryName);
    }
    if (data.channel !== undefined) {
      updates.push(`channel = $${paramIndex++}`);
      values.push(data.channel);
    }
    if (data.account !== undefined) {
      updates.push(`account = $${paramIndex++}`);
      values.push(data.account || null);
    }

    if (updates.length === 0) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "No fields to update");
    }

    updates.push(`updated_at = $${paramIndex++}`);
    values.push(new Date());
    values.push(id);

    await this.db.unsafe(
      `UPDATE categories SET ${updates.join(", ")} WHERE id = $${paramIndex}`,
      values
    );

    return this.getById(id);
  }

  static async delete(id: string): Promise<void> {
    await this.getById(id);
    await this.db`DELETE FROM categories WHERE id = ${id}`;
  }

  private static mapCategory(c: any): Category {
    return {
      id: c.id,
      businessName: c.business_name,
      categoryName: c.category_name,
      channel: c.channel,
      account: c.account,
      createdAt: c.created_at instanceof Date ? c.created_at.toISOString() : c.created_at,
      updatedAt: c.updated_at instanceof Date ? c.updated_at.toISOString() : c.updated_at,
    };
  }
}
