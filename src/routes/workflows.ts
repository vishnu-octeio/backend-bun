import { Router } from "./router";
import { WorkflowController } from "../controllers/workflow.controller";

export const workflowRoutes = new Router();

// GET /workflows
workflowRoutes.get("/", async (req) => {
  return WorkflowController.getAll();
});

// GET /workflows/:id
workflowRoutes.get("/:id", async (req, params) => {
  return WorkflowController.getById(req, params);
});

// POST /workflows
workflowRoutes.post("/", async (req) => {
  return WorkflowController.create(req);
});

// POST /workflows/:id/nodes
workflowRoutes.post("/:id/nodes", async (req, params) => {
  return WorkflowController.addNode(req, params);
});

// POST /workflows/:id/edges
workflowRoutes.post("/:id/edges", async (req, params) => {
  return WorkflowController.addEdge(req, params);
});

// GET /workflows/:id/nodes/:nodeId/summary
workflowRoutes.get("/:id/nodes/:nodeId/summary", async (req, params) => {
  return WorkflowController.getNodeSummary(req, params);
});

// DELETE /workflows/:id
workflowRoutes.delete("/:id", async (req, params) => {
  return WorkflowController.delete(req, params);
});
