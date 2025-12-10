import { ChatService } from "../services/chat.service";
import { successResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import { CreateChatDto, SendMessageDto } from "../dto/chat.dto";

export class ChatController {
  static async getAll() {
    const chats = await ChatService.getAll();
    return successResponse({ chats });
  }

  static async getById(req: Request, params?: Record<string, string>) {
    const chat = await ChatService.getById(params!.id);
    return successResponse({ chat });
  }

  static async create(req: Request) {
    const body = (await req.json()) as CreateChatDto;
    const chat = await ChatService.create(body);
    return successResponse({ chat }, HTTP_STATUS.CREATED);
  }

  static async getMessages(req: Request, params?: Record<string, string>) {
    const messages = await ChatService.getMessages(params!.id);
    return successResponse({ messages });
  }

  static async sendMessage(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as SendMessageDto;
    if (!body.senderId || !body.content) {
      throw new Error("senderId and content are required");
    }
    const message = await ChatService.sendMessage(params!.id, body);
    return successResponse({ message }, HTTP_STATUS.CREATED);
  }
}
