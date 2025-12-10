import { config } from "../config/env";
import { AppError } from "../middleware/errorHandler";
import { HTTP_STATUS } from "../config/constants";

// WhatsApp Service for Bun
export class WhatsappService {
  private static apiUrl = config.whatsapp.apiUrl;
  private static apiToken = config.whatsapp.apiToken;
  private static defaultTo = config.whatsapp.defaultTo;

  static async sendText(
    message: string,
    to?: string,
    context?: { executionId?: string; nodeId?: string },
  ): Promise<void> {
    const phone = to ?? this.defaultTo;
    
    // Normalize phone number (remove +, spaces, dashes)
    const normalizedPhone = phone?.replace(/[\s\+\-]/g, '') || '';
    
    console.log('📤 [WhatsApp SEND]', {
      originalPhone: phone,
      normalizedPhone: normalizedPhone,
      message: message.substring(0, 100) + (message.length > 100 ? '...' : ''),
      executionId: context?.executionId,
      nodeId: context?.nodeId,
      hasConfig: !!(this.apiUrl && this.apiToken),
      apiUrl: this.apiUrl,
    });

    if (!this.apiUrl || !this.apiToken) {
      // Dev mode: just log so that missing config doesn't break local testing
      console.log(
        '⚠️  [WhatsappService] (DEV MODE) WhatsApp API config missing, logging instead of sending',
        {
          apiUrl: this.apiUrl,
          to: normalizedPhone,
          message,
          executionId: context?.executionId,
          nodeId: context?.nodeId,
        },
      );
      return;
    }

    if (!normalizedPhone) {
      console.log(
        '⚠️  [WhatsappService] (DEV MODE) No recipient phone set, logging instead of sending',
        {
          message,
          executionId: context?.executionId,
          nodeId: context?.nodeId,
        },
      );
      return;
    }

    // IMPORTANT: WhatsApp Business API Restrictions
    // 1. Free-form text messages only work if recipient messaged you first (24-hour window)
    // 2. For outbound messages, you MUST use approved template messages
    // 3. Check webhook for delivery status updates
    
    // Send a simple text message using the provided content.
    // This will FAIL if recipient hasn't messaged you first (unless using template)
    const body = {
      messaging_product: 'whatsapp',
      to: normalizedPhone,
      type: 'text',
      text: {
        body: message,
      },
    };

    try {
      console.log('📡 [WhatsApp API Request]', {
        url: this.apiUrl,
        body: JSON.stringify(body, null, 2),
      });

      const res = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const text = await res.text();

      if (res.ok) {
        const responseData = JSON.parse(text);
        console.log('✅ [WhatsApp SEND SUCCESS]', {
          status: res.status,
          to: normalizedPhone,
          messageId: responseData.messages?.[0]?.id,
          executionId: context?.executionId,
          nodeId: context?.nodeId,
          fullResponse: text,
        });
        
        // Note: If message was sent but not received, check:
        // 1. Phone number format (should be country code + number without +)
        // 2. Recipient must have messaged you first (24-hour window)
        // 3. For outbound messages, use template messages
        if (responseData.messages?.[0]?.id) {
          console.log('💡 [WhatsApp TIP] Message sent successfully. If not received:');
          console.log('   - Ensure recipient has messaged you first (24-hour window)');
          console.log('   - Or use template messages for outbound');
          console.log('   - Check phone number format: country code + number (e.g., 919876543210)');
        }
      } else {
        console.error('❌ [WhatsApp SEND FAILED]', {
          status: res.status,
          to: normalizedPhone,
          executionId: context?.executionId,
          nodeId: context?.nodeId,
          error: text,
        });
        throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, `WhatsApp send failed: ${res.status} ${text}`);
      }
    } catch (error) {
      console.error('[WhatsappService] Error sending WhatsApp message:', error);
      throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, `Failed to send WhatsApp message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

  }
}
