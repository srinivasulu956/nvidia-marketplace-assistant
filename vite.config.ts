import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "node:http";

const API_ROUTE = "/api/chat";
const API_MODULE = "/api/chat.js";

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function withVercelHelpers(res: ServerResponse) {
  const helpers = {
    status(code: number) {
      res.statusCode = code;
      return helpers;
    },
    json(body: unknown) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(body));
      return helpers;
    },
    setHeader(name: string, value: string) {
      res.setHeader(name, value);
      return helpers;
    },
  };
  return helpers;
}

function localApi(): Plugin {
  return {
    name: "local-vercel-api",
    configureServer(server) {
      server.middlewares.use(API_ROUTE, async (req, res) => {
        try {
          const body = req.method === "POST" ? await readJsonBody(req) : undefined;
          const { default: handler } = await server.ssrLoadModule(API_MODULE);
          await handler({ method: req.method, body }, withVercelHelpers(res));
        } catch (error) {
          server.config.logger.error(`local api error: ${String(error)}`);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Local API error" }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return { plugins: [react(), localApi()] };
});
