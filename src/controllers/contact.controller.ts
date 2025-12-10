import { ContactService } from "../services/contact.service";
import { successResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import {
  CreateContactDto,
  UpdateContactDto,
  BulkUploadContactsDto,
  ContactQueryDto,
} from "../dto/contact.dto";

export class ContactController {
  static async getAll(req: Request) {
    const url = new URL(req.url);
    const query: ContactQueryDto = {
      channel: url.searchParams.get("channel") as any,
      categoryId: url.searchParams.get("categoryId") || undefined,
      status: url.searchParams.get("status") as any,
      search: url.searchParams.get("search") || undefined,
      page: parseInt(url.searchParams.get("page") || "1"),
      limit: parseInt(url.searchParams.get("limit") || "10"),
    };

    const result = await ContactService.getAll(query);
    return successResponse(result);
  }

  static async getById(req: Request, params?: Record<string, string>) {
    const contact = await ContactService.getById(params!.id);
    return successResponse({ contact });
  }

  static async create(req: Request) {
    const body = (await req.json()) as CreateContactDto;
    const contact = await ContactService.create(body);
    return successResponse({ contact }, HTTP_STATUS.CREATED);
  }

  static async update(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as UpdateContactDto;
    const contact = await ContactService.update(params!.id, body);
    return successResponse({ contact });
  }

  static async delete(req: Request, params?: Record<string, string>) {
    await ContactService.delete(params!.id);
    return successResponse({ message: "Contact deleted", id: params!.id });
  }

  static async bulkUpload(req: Request) {
    const body = (await req.json()) as BulkUploadContactsDto;
    const result = await ContactService.bulkUpload(body.contacts);
    return successResponse(result, HTTP_STATUS.CREATED);
  }

  static async getByCategory(req: Request, params?: Record<string, string>) {
    const result = await ContactService.getByCategory(params!.categoryId);
    return successResponse(result);
  }
}
