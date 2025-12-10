/**
 * Wrapper for async route handlers to catch errors
 */
export function asyncHandler(
  fn: (req: Request, params?: Record<string, string>) => Promise<Response>
) {
  return async (req: Request, params?: Record<string, string>): Promise<Response> => {
    try {
      return await fn(req, params);
    } catch (error) {
      throw error;
    }
  };
}

