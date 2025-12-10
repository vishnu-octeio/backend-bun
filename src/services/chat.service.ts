import { getDatabase } from "../db/database";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

export interface Chat {
  id: string;
  name: string | null;
  phoneNumber?: string;
  contactName?: string;
  channel?: "WhatsApp" | "Email" | "SMS";
  accountId?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export class ChatService {
  private static db = getDatabase();

  static async getAll(): Promise<Chat[]> {
    const chats = this.db.prepare("SELECT * FROM chats ORDER BY updated_at DESC").all() as any[];

    return chats.map((chat) => {
      const lastMessage = this.db
        .prepare("SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at DESC LIMIT 1")
        .get(chat.id) as any;

      return {
        id: chat.id,
        name: chat.name,
        phoneNumber: chat.phone_number,
        contactName: chat.contact_name,
        channel: chat.channel,
        accountId: chat.account_id,
        lastMessage: lastMessage?.content,
        lastMessageAt: lastMessage?.created_at,
        createdAt: chat.created_at,
        updatedAt: chat.updated_at,
      };
    });
  }

  static async getById(id: string): Promise<Chat> {
    const chat = this.db.prepare("SELECT * FROM chats WHERE id = ?").get(id) as any;
    if (!chat) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Chat not found");
    }

    return {
      id: chat.id,
      name: chat.name,
      phoneNumber: chat.phone_number,
      contactName: chat.contact_name,
      channel: chat.channel,
      accountId: chat.account_id,
      createdAt: chat.created_at,
      updatedAt: chat.updated_at,
    };
  }

  static async create(data: {
    phoneNumber?: string;
    contactName?: string;
    channel: "WhatsApp" | "Email" | "SMS";
    accountId?: string;
  }): Promise<Chat> {
    if (!data.channel) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "channel is required");
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const name = data.contactName || data.phoneNumber || `Chat ${id.slice(0, 8)}`;

    this.db
      .prepare("INSERT INTO chats (id, name, phone_number, contact_name, channel, account_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(id, name, data.phoneNumber || null, data.contactName || null, data.channel, data.accountId || null, now, now);

    return this.getById(id);
  }

  static async getMessages(chatId: string): Promise<Message[]> {
    await this.getById(chatId); // Verify chat exists

    const messages = this.db.prepare("SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC").all(chatId) as any[];

    return messages.map((m) => ({
      id: m.id,
      chatId: m.chat_id,
      senderId: m.sender_id,
      content: m.content,
      createdAt: m.created_at,
    }));
  }

  static async sendMessage(chatId: string, data: { senderId: string; content: string }): Promise<Message> {
    if (!data.senderId || !data.content) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "senderId and content are required");
    }

    await this.getById(chatId); // Verify chat exists

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    this.db.prepare("INSERT INTO messages (id, chat_id, sender_id, content, created_at) VALUES (?, ?, ?, ?, ?)").run(id, chatId, data.senderId, data.content, now);

    // Update chat's updated_at
    this.db.prepare("UPDATE chats SET updated_at = ? WHERE id = ?").run(now, chatId);

    return {
      id,
      chatId,
      senderId: data.senderId,
      content: data.content,
      createdAt: now,
    };
  }
}
