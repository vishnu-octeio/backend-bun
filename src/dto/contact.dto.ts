import { ContactChannel, ContactStatus } from '../entities/contact.entity';

export class CreateContactDto {
  businessName: string;
  name: string;
  channel: ContactChannel;
  categoryId?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  status?: ContactStatus | null;
}

export class UpdateContactDto {
  businessName?: string;
  name?: string;
  channel?: ContactChannel;
  categoryId?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  status?: ContactStatus | null;
  lastInteractTime?: string | null;
}

export class BulkUploadContactsDto {
  contacts: CreateContactDto[];
}

export class ContactQueryDto {
  channel?: ContactChannel;
  categoryId?: string;
  status?: ContactStatus;
  search?: string;
  page?: number;
  limit?: number;
}

