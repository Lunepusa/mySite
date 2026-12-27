import { callGmailBridge } from "API/Auth/GmailBridge.js";

export async function testGmailToken(request, env) {
  const result = await callGmailBridge(env, "ping");
  return Response.json(result);
}