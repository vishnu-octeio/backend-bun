import { CategoryChannel } from '../entities/category.entity';

export class CreateCategoryDto {
  businessName: string;
  categoryName: string;
  channel: CategoryChannel;
  account?: string | null;
}

export class UpdateCategoryDto {
  businessName?: string;
  categoryName?: string;
  channel?: CategoryChannel;
  account?: string | null;
}

export class CategoryQueryDto {
  channel?: CategoryChannel;
  search?: string;
  page?: number;
  limit?: number;
}

