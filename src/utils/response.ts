import { HTTP_STATUS } from "../config/constants";
import { corsHeaders } from "../middleware/cors";

export function successResponse<T>(data: T, statusCode: number = HTTP_STATUS.OK): Response {
  return new Response(JSON.stringify(data), {
    status: statusCode,
    headers: {
      ...corsHeaders(),
      "Content-Type": "application/json",
    },
  });
}

export function errorResponse(
  message: string,
  statusCode = HTTP_STATUS.BAD_REQUEST
): Response {
  return new Response(
    JSON.stringify({
      error: message,
      statusCode,
    }),
    {
      status: statusCode,
      headers: {
        ...corsHeaders(),
        "Content-Type": "application/json",
      },
    }
  );
}

