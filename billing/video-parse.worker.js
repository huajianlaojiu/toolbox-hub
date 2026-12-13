/**
 * Cloudflare Worker: first-party CORS proxy for Toolbox Hub video parse.
 *
 * The Toolbox Hub site is a static export on GitHub Pages. It cannot call
 * https://wenankuai.com/api/video-parse from the browser because that API
 * does not send Access-Control-Allow-Origin. This Worker forwards the parse
 * request and adds CORS only for Toolbox Hub and local preview origins.
 *
 * Deploy separately (do not commit secrets). After deploy, set the site build
 * env NEXT_PUBLIC_VIDEO_PARSE_URL to this Worker's HTTPS URL ending in /parse.
 *
 * Optional env:
 *   ALLOWED_ORIGINS   comma-separated exact origins (default includes
 *                     https://toolbox-hub.io plus common local preview hosts)
 *   UPSTREAM_PARSE_URL  default https://wenankuai.com/api/video-parse
 *
 * Routes:
 *   OPTIONS /parse
 *   POST    /parse   JSON body { url: string } → upstream JSON
 */
const DEFAULT_ORIGINS = [
  "https://toolbox-hub.io",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/parse" && url.pathname !== "/parse/") {
      return withCors(request, env, json({ success: false, error: "not_found" }, 404));
    }
    if (request.method === "OPTIONS") {
      return withCors(request, env, new Response(null, { status: 204 }));
    }
    if (request.method !== "POST") {
      return withCors(request, env, json({ success: false, error: "method_not_allowed" }, 405));
    }

    let target = "";
    try {
      const body = await request.json();
      target = typeof body?.url === "string" ? body.url.trim() : "";
    } catch {
      target = "";
    }
    if (!target || !/^https?:\/\//i.test(target) || target.length > 2000) {
      return withCors(request, env, json({ success: false, error: "Paste a valid http(s) video link." }, 400));
    }

    const upstreamUrl = env.UPSTREAM_PARSE_URL || "https://wenankuai.com/api/video-parse";
    let upstream;
    try {
      upstream = await fetch(upstreamUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ url: target }),
      });
    } catch {
      return withCors(request, env, json({ success: false, error: "upstream_unreachable" }, 502));
    }

    const text = await upstream.text();
    const response = new Response(absolutizePayload(text), {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("Content-Type") || "application/json; charset=utf-8" },
    });
    return withCors(request, env, response);
  },
};

export default worker;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  const configured = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const list = configured.length ? configured : DEFAULT_ORIGINS;
  if (origin && list.includes(origin)) return origin;
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return list[0] || "https://toolbox-hub.io";
}

function withCors(request, env, response) {
  const origin = allowedOrigin(request, env);
  response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Accept");
  response.headers.set("Vary", "Origin");
  return response;
}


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
