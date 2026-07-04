import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const tradesFilePath = path.join(projectRoot, "data", "trades.json");

async function ensureTradesFile() {
  await fs.mkdir(path.dirname(tradesFilePath), { recursive: true });

  try {
    await fs.access(tradesFilePath);
  } catch {
    await fs.writeFile(tradesFilePath, "[]\n", "utf-8");
  }
}

async function readTradesFile() {
  await ensureTradesFile();
  const content = await fs.readFile(tradesFilePath, "utf-8");
  const parsed = JSON.parse(content || "[]");
  return Array.isArray(parsed) ? parsed : [];
}

async function writeTradesFile(trades: unknown) {
  if (!Array.isArray(trades)) {
    throw new Error("Trades payload must be an array.");
  }

  await ensureTradesFile();
  await fs.writeFile(tradesFilePath, `${JSON.stringify(trades, null, 2)}\n`, "utf-8");
}

function readRequestBody(req: import("node:http").IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 60_000_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });

    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function sendJson(res: import("node:http").ServerResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

function tradeJsonFileApi() {
  return {
    name: "trade-json-file-api",
    configureServer(server: import("vite").ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        const requestUrl = new URL(req.url ?? "/", "http://127.0.0.1");

        if (requestUrl.pathname !== "/api/trades") {
          next();
          return;
        }

        try {
          if (req.method === "GET") {
            sendJson(res, 200, await readTradesFile());
            return;
          }

          if (req.method === "PUT") {
            const body = await readRequestBody(req);
            const trades = JSON.parse(body || "[]");
            await writeTradesFile(trades);
            sendJson(res, 200, { ok: true });
            return;
          }

          sendJson(res, 405, { error: "Method not allowed." });
        } catch (error) {
          sendJson(res, 500, {
            error: error instanceof Error ? error.message : "Could not access trades JSON file.",
          });
        }
      });
    },
    configurePreviewServer(server: import("vite").PreviewServer) {
      server.middlewares.use(async (req, res, next) => {
        const requestUrl = new URL(req.url ?? "/", "http://127.0.0.1");

        if (requestUrl.pathname !== "/api/trades") {
          next();
          return;
        }

        try {
          if (req.method === "GET") {
            sendJson(res, 200, await readTradesFile());
            return;
          }

          if (req.method === "PUT") {
            const body = await readRequestBody(req);
            const trades = JSON.parse(body || "[]");
            await writeTradesFile(trades);
            sendJson(res, 200, { ok: true });
            return;
          }

          sendJson(res, 405, { error: "Method not allowed." });
        } catch (error) {
          sendJson(res, 500, {
            error: error instanceof Error ? error.message : "Could not access trades JSON file.",
          });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [tradeJsonFileApi(), react()],
  preview: {
    host: '127.0.0.1',
    port: 4173,
    allowedHosts: [
      'trade.lazarelvis.ro',
      'www.trade.lazarelvis.ro',
    ],
  },
});
