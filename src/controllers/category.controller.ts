import { CategoryService } from "../services/category.service";
import { successResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import { CreateCategoryDto, UpdateCategoryDto, CategoryQueryDto } from "../dto/category.dto";

export class CategoryController {
  static async getAll(req: Request) {
    const url = new URL(req.url);
    const query: CategoryQueryDto = {
      channel: url.searchParams.get("channel") as any,
      search: url.searchParams.get("search") || undefined,
      page: parseInt(url.searchParams.get("page") || "1"),
      limit: parseInt(url.searchParams.get("limit") || "10"),
    };
    const result = await CategoryService.getAll(query);
    return successResponse(result);
  }

  static async getById(req: Request, params?: Record<string, string>) {
    const category = await CategoryService.getById(params!.id);
    return successResponse({ category });
  }

  static async create(req: Request) {
    const body = (await req.json()) as CreateCategoryDto;
    const category = await CategoryService.create({
      ...body,
      account: body.account ?? undefined,
    });
    return successResponse({ category }, HTTP_STATUS.CREATED);
  }

  static async update(req: Request, params?: Record<string, string>) {
    const body = (await req.json()) as UpdateCategoryDto;
    const category = await CategoryService.update(params!.id, body);
    return successResponse({ category });
  }

  static async delete(req: Request, params?: Record<string, string>) {
    await CategoryService.delete(params!.id);
    return successResponse({ message: "Category deleted", id: params!.id });
  }

  static async downloadContacts(req: Request, params?: Record<string, string>) {
    // For now, return a message. In production, generate CSV/Excel
    return successResponse({
      message: "Download ready",
      downloadUrl: `/api/categories/${params!.id}/contacts/download/file`,
    });
  }
}
