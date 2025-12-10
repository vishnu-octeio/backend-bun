import { Router } from "./router";
import { CategoryController } from "../controllers/category.controller";

export const categoryRoutes = new Router();

// GET /categories
categoryRoutes.get("/", async (req) => {
  return CategoryController.getAll(req);
});

// GET /categories/:id
categoryRoutes.get("/:id", async (req, params) => {
  return CategoryController.getById(req, params);
});

// POST /categories
categoryRoutes.post("/", async (req) => {
  return CategoryController.create(req);
});

// PUT /categories/:id
categoryRoutes.put("/:id", async (req, params) => {
  return CategoryController.update(req, params);
});

// DELETE /categories/:id
categoryRoutes.delete("/:id", async (req, params) => {
  return CategoryController.delete(req, params);
});

// GET /categories/:id/contacts/download
categoryRoutes.get("/:id/contacts/download", async (req, params) => {
  return CategoryController.downloadContacts(req, params);
});
