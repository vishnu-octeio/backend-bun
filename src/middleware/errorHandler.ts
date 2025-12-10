import { HTTP_STATUS, ERROR_MESSAGES } from "../config/constants";
import { corsHeaders } from "./cors";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(error: unknown): Response {
  console.error("Server error:", error);

  if (error instanceof AppError) {
    return new Response(
      JSON.stringify({
        error: error.message,
        statusCode: error.statusCode,
      }),
      {
        status: error.statusCode,
        headers: {
          ...corsHeaders(),
          "Content-Type": "application/json",
        },
      }
    );
  }

  // Unknown error
  return new Response(
    JSON.stringify({
      error: ERROR_MESSAGES.SERVER_ERROR,
      message: error instanceof Error ? error.message : String(error),
    }),
    {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      headers: {
        ...corsHeaders(),
        "Content-Type": "application/json",
      },
    }
  );
}

