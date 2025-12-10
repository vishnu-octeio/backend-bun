export class CreateChatDto {
  name?: string;
}

export class SendMessageDto {
  senderId: string;
  content: string;
}

