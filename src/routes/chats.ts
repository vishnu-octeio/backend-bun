import { Router } from "./router";
import { ChatController } from "../controllers/chat.controller";

export const chatRoutes = new Router();

// GET /chats
chatRoutes.get("/", async () => {
  return ChatController.getAll();
});

// GET /chats/:id
chatRoutes.get("/:id", async (req, params) => {
  return ChatController.getById(req, params);
});

// POST /chats
chatRoutes.post("/", async (req) => {
  return ChatController.create(req);
});

// GET /chats/:id/messages
chatRoutes.get("/:id/messages", async (req, params) => {
  return ChatController.getMessages(req, params);
});

// POST /chats/:id/messages
chatRoutes.post("/:id/messages", async (req, params) => {
  return ChatController.sendMessage(req, params);
});
