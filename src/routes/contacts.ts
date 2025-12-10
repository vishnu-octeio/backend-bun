import { Router } from "./router";
import { ContactController } from "../controllers/contact.controller";

export const contactRoutes = new Router();

// GET /contacts
contactRoutes.get("/", async (req) => {
  return ContactController.getAll(req);
});

// GET /contacts/:id
contactRoutes.get("/:id", async (req, params) => {
  return ContactController.getById(req, params);
});

// POST /contacts
contactRoutes.post("/", async (req) => {
  return ContactController.create(req);
});

// PUT /contacts/:id
contactRoutes.put("/:id", async (req, params) => {
  return ContactController.update(req, params);
});

// DELETE /contacts/:id
contactRoutes.delete("/:id", async (req, params) => {
  return ContactController.delete(req, params);
});

// POST /contacts/upload
contactRoutes.post("/upload", async (req) => {
  return ContactController.bulkUpload(req);
});

// GET /contacts/category/:categoryId
contactRoutes.get("/category/:categoryId", async (req, params) => {
  return ContactController.getByCategory(req, params);
});
