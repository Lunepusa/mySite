const ALLOWED_ORIGINS = [
  "https://9q79vl-3000.csb.app",
  "https://lunepusa.pages.dev",
  "http://localhost:3000",
  "https://lunepusa.com",
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  return /^https:\/\/[a-z0-9-]+\.lunepusa\.pages\.dev$/.test(origin);
}

export function withCors(response, request) {
  const origin = request.headers.get("Origin");
  if (isAllowedOrigin(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
  }
  response.headers.set("Access-Control-Allow-Credentials", "true");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  return response;
}