/**
 * Real WhatsApp delivery to the company president (Nelson Campelo) via the
 * self-hosted WhatsGate (OpenWA) gateway already running on the VPS.
 *
 * NOT WIRED YET — intentionally. Sending a live WhatsApp message needs three
 * things this project doesn't have yet: the president's WhatsApp number, a
 * WhatsGate API key/session for this app, and the recipient's confirmation
 * that automated security pages should go to that number. Faking a "sent"
 * result here would make the security feature lie about what it did, which
 * is worse than not having it — so this stays a clearly-marked stub until
 * `WHATSGATE_API_KEY`, `WHATSGATE_SESSION_ID` and `PRESIDENT_WHATSAPP_NUMBER`
 * are set.
 */
export interface NotifyResult {
  sent: boolean;
  reason?: "not_configured" | "request_failed";
}

export async function notifyPresidentOfSecurityEvent(summary: string): Promise<NotifyResult> {
  const { WHATSGATE_API_KEY, WHATSGATE_SESSION_ID, WHATSGATE_BASE_URL, PRESIDENT_WHATSAPP_NUMBER } =
    process.env;

  if (!WHATSGATE_API_KEY || !WHATSGATE_SESSION_ID || !PRESIDENT_WHATSAPP_NUMBER) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    const res = await fetch(`${WHATSGATE_BASE_URL}/sessions/${WHATSGATE_SESSION_ID}/messages/send/text`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": WHATSGATE_API_KEY,
      },
      body: JSON.stringify({ to: PRESIDENT_WHATSAPP_NUMBER, text: summary }),
    });
    return { sent: res.ok, reason: res.ok ? undefined : "request_failed" };
  } catch {
    return { sent: false, reason: "request_failed" };
  }
}
