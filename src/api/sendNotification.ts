export type NotificationPayload = {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
};

export async function sendNotification(payload: NotificationPayload) {
  const base = (import.meta as any).env?.VITE_API_BASE || '';
  const url = `${base}/send-email`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'send failed');
  }

  return res.json();
}
