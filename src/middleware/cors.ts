import { config } from "../config/env";

export function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": config.cors.origin,
    "Access-Control-Allow-Methods": config.cors.methods.join(", "),
    "Access-Control-Allow-Headers": config.cors.allowedHeaders.join(", "),
  };
}

export function handleCors(req: Request): Response | null {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(),
    });
  }
  return null;
}

