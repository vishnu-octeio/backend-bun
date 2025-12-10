import { getDatabase } from "../db/database";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

export interface Contact {
  id: string;
  businessName: string;
  name: string;
  channel: "WA" | "Email";
  categoryId?: string | null;
  categoryName?: string | null;
  lastInteractTime?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  status?: "Active" | "Inactive" | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactListQuery {
  channel?: "WA" | "Email";
  categoryId?: string;
  status?: "Active" | "Inactive";
  search?: string;
  page?: number;
  limit?: number;
}

export interface ContactListResponse {
  contacts: Contact[];
  total: number;
}

export class ContactService {
  private static get db() {
    return getDatabase();
  }

  static async getAll(query: ContactListQuery = {}): Promise<ContactListResponse> {
    const {
      channel,
      categoryId,
      status,
      search,
      page = 1,
      limit = 10,
    } = query;

    // Build WHERE clause parts
    const parts: string[] = [];
    if (channel) {
      const escaped = String(channel).replace(/'/g, "''");
      parts.push(`c.channel = '${escaped}'`);
    }

    if (categoryId !== undefined) {
      if (categoryId === "null") {
        parts.push("c.category_id IS NULL");
      } else {
        const escaped = String(categoryId).replace(/'/g, "''");
        parts.push(`c.category_id = '${escaped}'`);
      }
    }

    if (status) {
      const escaped = String(status).replace(/'/g, "''");
      parts.push(`c.status = '${escaped}'`);
    }

    if (search) {
      const searchTerm = `%${String(search).replace(/'/g, "''")}%`;
      parts.push(`(c.business_name ILIKE '${searchTerm}' OR c.name ILIKE '${searchTerm}' OR c.phone_number ILIKE '${searchTerm}' OR c.email ILIKE '${searchTerm}')`);
    }

    const whereClause = parts.length > 0 ? `WHERE ${parts.join(" AND ")}` : "";

    // Get total count
    const countResult = await this.db.unsafe(
      `SELECT COUNT(*) as total FROM contacts c LEFT JOIN categories cat ON c.category_id = cat.id ${whereClause}`
    );
    const total = Number(countResult[0]?.total || 0);

    // Get paginated results
    const offset = (page - 1) * limit;
    const contacts = await this.db.unsafe(
      `SELECT c.*, cat.category_name FROM contacts c LEFT JOIN categories cat ON c.category_id = cat.id ${whereClause} ORDER BY c.created_at DESC LIMIT ${limit} OFFSET ${offset}`
    );

    return {
      contacts: contacts.map((c) => this.mapContact(c)),
      total,
    };
  }

  static async getById(id: string): Promise<Contact> {
    const [contact] = await this.db`
      SELECT c.*, cat.category_name 
      FROM contacts c 
      LEFT JOIN categories cat ON c.category_id = cat.id 
      WHERE c.id = ${id}
    `;

    if (!contact) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Contact not found");
    }

    return this.mapContact(contact);
  }

  static async create(data: {
    businessName: string;
    name: string;
    channel: "WA" | "Email";
    categoryId?: string | null;
    phoneNumber?: string | null;
    email?: string | null;
    status?: "Active" | "Inactive" | null;
  }): Promise<Contact> {
    if (!data.businessName || !data.name || !data.channel) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "businessName, name, and channel are required");
    }

    if (data.channel === "WA" && !data.phoneNumber) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "phoneNumber is required when channel is WA");
    }

    if (data.channel === "Email" && !data.email) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "email is required when channel is Email");
    }

    const id = crypto.randomUUID();
    const now = new Date();

    await this.db`
      INSERT INTO contacts (
        id, business_name, name, channel, category_id, phone_number, email, status, created_at, updated_at
      ) VALUES (
        ${id}, ${data.businessName}, ${data.name}, ${data.channel}, 
        ${data.categoryId || null}, ${data.phoneNumber || null}, 
        ${data.email || null}, ${data.status || null}, ${now}, ${now}
      )
    `;

    return this.getById(id);
  }

  static async update(id: string, data: Partial<Contact>): Promise<Contact> {
    await this.getById(id); // Verify exists

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.businessName !== undefined) {
      updates.push(`business_name = $${paramIndex++}`);
      values.push(data.businessName);
    }
    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.channel !== undefined) {
      updates.push(`channel = $${paramIndex++}`);
      values.push(data.channel);
    }
    if (data.categoryId !== undefined) {
      updates.push(`category_id = $${paramIndex++}`);
      values.push(data.categoryId || null);
    }
    if (data.phoneNumber !== undefined) {
      updates.push(`phone_number = $${paramIndex++}`);
      values.push(data.phoneNumber || null);
    }
    if (data.email !== undefined) {
      updates.push(`email = $${paramIndex++}`);
      values.push(data.email || null);
    }
    if (data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      values.push(data.status || null);
    }
    if (data.lastInteractTime !== undefined) {
      updates.push(`last_interact_time = $${paramIndex++}`);
      values.push(data.lastInteractTime ? new Date(data.lastInteractTime) : null);
    }

    if (updates.length === 0) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "No fields to update");
    }

    updates.push(`updated_at = $${paramIndex++}`);
    values.push(new Date());
    values.push(id);

    await this.db.unsafe(
      `UPDATE contacts SET ${updates.join(", ")} WHERE id = $${paramIndex}`,
      values
    );

    return this.getById(id);
  }

  static async delete(id: string): Promise<void> {
    await this.getById(id); // Verify exists
    await this.db`DELETE FROM contacts WHERE id = ${id}`;
  }

  static async bulkUpload(contacts: Array<Omit<Contact, "id" | "createdAt" | "updatedAt" | "categoryName">>): Promise<{ created: number; errors: string[] }> {
    let created = 0;
    const errors: string[] = [];

    for (const contactData of contacts) {
      try {
        await this.create(contactData);
        created++;
      } catch (error) {
        errors.push(`Error creating contact: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    return { created, errors };
  }

  static async getByCategory(categoryId: string): Promise<ContactListResponse> {
    const contacts = await this.db`
      SELECT c.*, cat.category_name 
      FROM contacts c 
      LEFT JOIN categories cat ON c.category_id = cat.id 
      WHERE c.category_id = ${categoryId}
    `;

    return {
      contacts: contacts.map((c) => this.mapContact(c)),
      total: contacts.length,
    };
  }

  private static mapContact(c: any): Contact {
    return {
      id: c.id,
      businessName: c.business_name,
      name: c.name,
      channel: c.channel,
      categoryId: c.category_id,
      categoryName: c.category_name,
      lastInteractTime: c.last_interact_time instanceof Date ? c.last_interact_time.toISOString() : c.last_interact_time,
      phoneNumber: c.phone_number,
      email: c.email,
      status: c.status,
      createdAt: c.created_at instanceof Date ? c.created_at.toISOString() : c.created_at,
      updatedAt: c.updated_at instanceof Date ? c.updated_at.toISOString() : c.updated_at,
    };
  }
}
