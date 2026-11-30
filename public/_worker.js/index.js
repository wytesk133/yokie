import { handleRequest } from "./server.js";

export default {
  async fetch(request, env, _ctx) {
    if (request.method === "GET" || request.method === "HEAD") {
      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404) return assetResponse;
    }

    return handleRequest(request, { event: { locals: { db: env.DB } } });
  },
};
