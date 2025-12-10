import { Router } from "./router";
import { workflowRoutes } from "./workflows";
import { contactRoutes } from "./contacts";
import { campaignRoutes } from "./campaigns";
import { categoryRoutes } from "./categories";
import { executionRoutes } from "./executions";
import { chatRoutes } from "./chats";
import { whatsappRoutes } from "./whatsapp";

export const router = new Router();

// Register all routes
router.use("/workflows", workflowRoutes);
router.use("/contacts", contactRoutes);
router.use("/campaigns", campaignRoutes);
router.use("/categories", categoryRoutes);
router.use("/executions", executionRoutes);
router.use("/chats", chatRoutes);
router.use("", whatsappRoutes); // WhatsApp routes are already prefixed

// Health check
router.get("/health", () => {
  return Response.json({ status: "ok", timestamp: new Date().toISOString() });
});

