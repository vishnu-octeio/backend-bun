import { Router } from "./router";
import { CampaignController } from "../controllers/campaign.controller";

export const campaignRoutes = new Router();

// GET /campaigns
campaignRoutes.get("/", async (req) => {
  return CampaignController.getAll(req);
});

// GET /campaigns/stats
campaignRoutes.get("/stats", async () => {
  return CampaignController.getStats();
});

// GET /campaigns/:id
campaignRoutes.get("/:id", async (req, params) => {
  return CampaignController.getById(req, params);
});

// POST /campaigns
campaignRoutes.post("/", async (req) => {
  return CampaignController.create(req);
});

// PUT /campaigns/:id
campaignRoutes.put("/:id", async (req, params) => {
  return CampaignController.update(req, params);
});

// DELETE /campaigns/:id
campaignRoutes.delete("/:id", async (req, params) => {
  return CampaignController.delete(req, params);
});

// PATCH /campaigns/:id/status
campaignRoutes.patch("/:id/status", async (req, params) => {
  return CampaignController.updateStatus(req, params);
});

// PATCH /campaigns/:id/approval
campaignRoutes.patch("/:id/approval", async (req, params) => {
  return CampaignController.updateApprovalStatus(req, params);
});
