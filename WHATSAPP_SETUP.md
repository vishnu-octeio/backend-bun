# WhatsApp Business API Setup Guide

## Problem: Message Sent but Not Received

If your message shows `status: 200` but recipient doesn't receive it, this is due to **WhatsApp Business API restrictions**.

## Why Messages Don't Get Delivered

### 1. **24-Hour Window Restriction**
- Free-form text messages **ONLY work** if the recipient messaged you first
- The window is **24 hours** from their last message
- After 24 hours, you can only send **template messages**

### 2. **Template Messages Required for Outbound**
- If recipient hasn't messaged you first, you **MUST** use approved template messages
- Templates must be approved by Meta/Facebook
- Templates have specific format requirements

## Solutions

### Option 1: Have Recipient Message First (Easiest for Testing)
1. Ask recipient to send you a message: "Hi" or "Hello"
2. This opens the 24-hour window
3. Now you can send free-form messages for 24 hours

### Option 2: Use Template Messages (For Production)
1. Go to Meta Business Manager
2. Create and submit a template message
3. Wait for approval (usually 24-48 hours)
4. Use template format in your code

### Option 3: Check Delivery Status
- Webhook receives status updates (sent, delivered, read, failed)
- Check server logs for delivery status
- Failed messages will show error details

## Current Configuration

Your `.env` file has:
```
WHATSAPP_API_URL=https://graph.facebook.com/v22.0/914951605027565/messages
WHATSAPP_API_TOKEN=your_token
WHATSAPP_DEFAULT_TO=918923996770
```

## Testing Steps

1. **Send a message from your phone** to the WhatsApp Business number
2. **Wait for webhook** to receive it (check server logs)
3. **Then trigger workflow** - message should be delivered

## Webhook URL Setup

In Meta Business Manager, set webhook URL to:
```
http://your-server.com/webhooks/whatsapp
```

For local testing, use ngrok:
```bash
ngrok http 3000
```
Then use ngrok URL in Meta Business Manager.

## Template Message Example

```typescript
const body = {
  messaging_product: 'whatsapp',
  to: normalizedPhone,
  type: 'template',
  template: {
    name: 'hello_world', // Your approved template name
    language: {
      code: 'en'
    }
  }
};
```

## Debugging

Check server logs for:
- `📥 [WhatsApp INCOMING]` - Incoming messages
- `📊 [WhatsApp STATUS UPDATE]` - Delivery status
- `❌ [WhatsApp DELIVERY FAILED]` - Failed deliveries with error details

