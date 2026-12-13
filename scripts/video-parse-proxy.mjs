#!/usr/bin/env node
/**
 * Local stand-in for billing/video-parse.worker.js.
 * Does not deploy anything. Listens on 127.0.0.1:8787 by default.
 *
 *   node scripts/video-parse-proxy.mjs
 */
import http from "node:http";

const PORT = Number(process.env.VIDEO_PARSE_PROXY_PORT || 8787);
const UPSTREAM = process.env.UPSTREAM_PARSE_URL || "https://wenankuai.com/api/video-parse";
const HOST = "127.0.0.1";

const DEFAULT_ORIGINS = new Set([
  "https://toolbox-hub.io",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

function corsOrigin(req) {
  const origin = req.headers.origin || "";
  if (origin && DEFAULT_ORIGINS.has(origin)) return origin;
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return "http://127.0.0.1:4173";
}

function send(req, res, status, body, contentType = "application/json; charset=utf-8") {
  const origin = corsOrigin(req);
  res.writeHead(status, {
    "Content-Type": contentType,
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    Vary: "Origin",
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  if (url.pathname !== "/parse" && url.pathname !== "/parse/") {
    send(req, res, 404, JSON.stringify({ success: false, error: "not_found" }));
    return;
  }
  if (req.method === "OPTIONS") {
    send(req, res, 204, "");
    return;
  }
  if (req.method !== "POST") {
    send(req, res, 405, JSON.stringify({ success: false, error: "method_not_allowed" }));
    return;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  let target = "";
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    target = typeof parsed.url === "string" ? parsed.url.trim() : "";
  } catch {
    target = "";
  }
  if (!target || !/^https?:\/\//i.test(target) || target.length > 2000) {
    send(req, res, 400, JSON.stringify({ success: false, error: "Paste a valid http(s) video link." }));
    return;
  }

  try {
    const upstream = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ url: target }),
    });
    const text = await upstream.text();
    const rewritten = absolutizePayload(text);
    send(req, res, upstream.status, rewritten, upstream.headers.get("content-type") || "application/json; charset=utf-8");
  } catch (error) {
    send(req, res, 502, JSON.stringify({ success: false, error: "upstream_unreachable", detail: String(error) }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`video-parse local proxy on http://${HOST}:${PORT}/parse → ${UPSTREAM}`);
});


function absolutizePayload(text) {
  try {
    const data = JSON.parse(text);
    for (const key of ["downloadUrl", "videoUrl", "coverUrl"]) {
      if (typeof data[key] === "string" && data[key].startsWith("/")) {
        data[key] = "https://wenankuai.com" + data[key];
      }
    }
    if (Array.isArray(data.images)) {
      data.images = data.images.map((item) =>
        typeof item === "string" && item.startsWith("/") ? "https://wenankuai.com" + item : item,
      );
    }
    return JSON.stringify(data);
  } catch {
    return text;
  }
}
