export function logger(req: Request) {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  
  console.log(`[${timestamp}] ${method} ${url}`);
}

export function logError(error: unknown, context?: string) {
  const timestamp = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  
  console.error(`[${timestamp}] ERROR${context ? ` [${context}]` : ""}:`, message);
  if (stack && process.env.NODE_ENV === "development") {
    console.error(stack);
  }
}

