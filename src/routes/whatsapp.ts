import { Router } from "./router";
import { WhatsappWebhookController } from "../controllers/whatsapp.controller";

export const whatsappRoutes = new Router();

// WhatsApp webhook verification (GET)
whatsappRoutes.get("/webhooks/whatsapp", async (req: Request) => {
  return await WhatsappWebhookController.verify(req);
});

// WhatsApp webhook incoming messages (POST)
whatsappRoutes.post("/webhooks/whatsapp", async (req: Request) => {
  return await WhatsappWebhookController.handleIncoming(req);
});

