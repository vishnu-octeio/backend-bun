import { successResponse } from "../utils/response";
import { HTTP_STATUS } from "../config/constants";
import { ExecutionService } from "../services/execution.service";
import { executionWorkflowRunner } from "../services/execution.workflow";
import { config } from "../config/env";

export class WhatsappWebhookController {
  static async verify(req: Request) {
    const url = new URL(req.url);
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");
    const expectedToken = config.whatsapp.verifyToken;

    console.log('🔐 [WhatsApp VERIFY]', {
      mode,
      token: token ? '***' : null,
      expectedToken: expectedToken ? '***' : null,
      challenge,
    });

    // Dev-friendly behaviour:
    // - If expected token is set, enforce match.
    // - If not set, accept any token (so validation doesn't block you).
    if (mode === 'subscribe') {
      if (!expectedToken || token === expectedToken) {
        console.log('✅ [WhatsApp VERIFY SUCCESS]');
        return new Response(challenge ?? '', {
          status: HTTP_STATUS.OK,
          headers: { 'Content-Type': 'text/plain' },
        });
      }
    }

    console.log('❌ [WhatsApp VERIFY FAILED] - Token mismatch');
    return new Response('Forbidden', { status: HTTP_STATUS.FORBIDDEN });
  }

  static async handleIncoming(req: Request) {
    const body = (await req.json()) as any;
    console.log('📥 [WhatsApp INCOMING] Raw webhook:', JSON.stringify(body, null, 2));

    try {
      const change = body?.entry?.[0]?.changes?.[0];
      const value = change?.value;
      
      // Handle status updates (delivery, read, sent)
      if (value?.statuses && value.statuses.length > 0) {
        const status = value.statuses[0];
        console.log('📊 [WhatsApp STATUS UPDATE]', {
          messageId: status.id,
          status: status.status,
          timestamp: status.timestamp,
          recipientId: status.recipient_id,
          errors: status.errors,
        });
        
        // Log delivery issues
        if (status.status === 'failed' || status.errors) {
          console.error('❌ [WhatsApp DELIVERY FAILED]', {
            messageId: status.id,
            errors: status.errors,
            recipientId: status.recipient_id,
          });
        }
        
        return new Response('OK', { status: HTTP_STATUS.OK });
      }
      
      // Handle incoming messages
      const msg = value?.messages?.[0];
      const waId: string | undefined = msg?.from ?? value?.contacts?.[0]?.wa_id;
      const text: string | undefined = msg?.text?.body;

      console.log('📥 [WhatsApp INCOMING] Parsed:', {
        waId,
        text: text?.substring(0, 100),
        messageType: msg?.type,
        timestamp: msg?.timestamp,
      });

      if (!waId || !text) {
        console.log('⚠️  [WhatsApp INCOMING] Missing waId or text in payload, skipping automation');
        return new Response('OK', { status: HTTP_STATUS.OK });
      }

      // Find latest execution for this WhatsApp user
      console.log('🔍 [WhatsApp INCOMING] Looking for execution with waId:', waId);
      const exec = await ExecutionService.findLatestByWhatsAppId(waId);
      if (!exec) {
        console.log(
          '⚠️  [WhatsApp INCOMING] No execution found for WhatsApp ID, skipping',
          { waId },
        );
        return new Response('OK', { status: HTTP_STATUS.OK });
      }

      console.log('✅ [WhatsApp INCOMING] Found execution:', {
        executionId: exec.id,
        workflowId: exec.workflowId,
        currentNodeId: exec.currentNodeId,
        userId: exec.userId,
      });

      console.log('🔄 [WhatsApp INCOMING] Advancing workflow with DBOS:', {
        executionId: exec.id,
        currentNodeId: exec.currentNodeId,
        userReply: text,
      });

      await executionWorkflowRunner.advanceExecutionWithReply(exec.id, text);
      
      console.log('✅ [WhatsApp INCOMING] Workflow advanced successfully');

      return new Response('OK', { status: HTTP_STATUS.OK });
    } catch (err) {
      console.error('❌ [WhatsApp INCOMING] Error handling incoming message:', err);
      console.error('Error details:', err instanceof Error ? err.stack : err);
      return new Response('OK', { status: HTTP_STATUS.OK });
    }
  }
}
