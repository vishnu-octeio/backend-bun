type RouteHandler = (req: Request, params?: Record<string, string>) => Response | Promise<Response>;

export class Router {
  private routes: Map<string, Map<string, RouteHandler>> = new Map();

  private addRoute(method: string, path: string, handler: RouteHandler) {
    if (!this.routes.has(path)) {
      this.routes.set(path, new Map());
    }
    this.routes.get(path)!.set(method, handler);
  }

  get(path: string, handler: RouteHandler) {
    this.addRoute("GET", path, handler);
  }

  post(path: string, handler: RouteHandler) {
    this.addRoute("POST", path, handler);
  }

  put(path: string, handler: RouteHandler) {
    this.addRoute("PUT", path, handler);
  }

  patch(path: string, handler: RouteHandler) {
    this.addRoute("PATCH", path, handler);
  }

  delete(path: string, handler: RouteHandler) {
    this.addRoute("DELETE", path, handler);
  }

  use(prefix: string, subRouter: Router) {
    // Merge sub-router routes with prefix
    subRouter.routes.forEach((methods, path) => {
      const fullPath = prefix + (path === "/" ? "" : path);
      methods.forEach((handler, method) => {
        this.addRoute(method, fullPath, handler);
      });
    });
  }

  async handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    // Try exact match first
    let route = this.routes.get(path);
    if (route && route.has(method)) {
      return route.get(method)!(req);
    }

    // Try pattern matching (e.g., /workflows/:id)
    for (const [routePath, methods] of this.routes.entries()) {
      const params = this.matchRoute(routePath, path);
      if (params !== null && methods.has(method)) {
        return methods.get(method)!(req, params);
      }
    }

    return new Response(
      JSON.stringify({ error: "Not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  private matchRoute(pattern: string, path: string): Record<string, string> | null {
    const patternParts = pattern.split("/");
    const pathParts = path.split("/");

    if (patternParts.length !== pathParts.length) {
      return null;
    }

    const params: Record<string, string> = {};

    for (let i = 0; i < patternParts.length; i++) {
      const patternPart = patternParts[i];
      const pathPart = pathParts[i];

      if (patternPart.startsWith(":")) {
        params[patternPart.slice(1)] = pathPart;
      } else if (patternPart !== pathPart) {
        return null;
      }
    }

    return params;
  }
}

