import { Router } from "./router";
import { ExecutionController } from "../controllers/execution.controller";

export const executionRoutes = new Router();

// POST /executions
executionRoutes.post("/", async (req) => {
  return ExecutionController.create(req);
});

// POST /executions/dbos-run
executionRoutes.post("/dbos-run", async (req) => {
  return ExecutionController.dbosRun(req);
});

// POST /executions/:id/step
executionRoutes.post("/:id/step", async (req, params) => {
  return ExecutionController.step(req, params);
});

// GET /executions/:id
executionRoutes.get("/:id", async (req, params) => {
  return ExecutionController.getById(req, params);
});
