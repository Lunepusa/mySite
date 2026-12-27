import { callGmailBridge } from "API/Auth/GmailBridge.js";

export async function sendEmail(
  env,
  toAddress,
  subject,
  htmlMessage,
  replyTo = null
) {
  return await callGmailBridge(env, "send_email", {
    to: toAddress,
    subject,
    htmlBody: htmlMessage,
    replyTo: replyTo || undefined,
  });
}