export type PushState =
  | "loading"
  | "unsupported"
  /** iPhone/iPad in a browser tab: push only works from the Home Screen app. */
  | "install"
  | "denied"
  | "off"
  | "on";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

function isIosBrowserTab() {
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    // iPadOS reports itself as a Mac
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios && !window.matchMedia("(display-mode: standalone)").matches;
}

async function saveSubscription(sub: PushSubscription) {
  const json = sub.toJSON();
  const res = await fetch("/api/notifications/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys }),
  });
  if (!res.ok) throw new Error("通知の登録に失敗しました");
}

async function currentSubscription() {
  const reg = await navigator.serviceWorker.getRegistration();
  return (await reg?.pushManager.getSubscription()) ?? null;
}

export async function getPushState(): Promise<PushState> {
  if (isIosBrowserTab()) return "install";
  if (
    !("Notification" in window) ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return "unsupported";
  }
  if (Notification.permission === "denied") return "denied";
  if (Notification.permission !== "granted") return "off";
  const sub = await currentSubscription();
  if (!sub) return "off";
  // The server may have dropped this device; registering again is harmless.
  await saveSubscription(sub);
  return "on";
}

/** Must be called from a tap: browsers ignore permission requests otherwise. */
export async function enablePush(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return getPushState();

  const { publicKey } = await (
    await fetch("/api/notifications/subscribe")
  ).json();
  if (!publicKey) throw new Error("プッシュ通知はサーバーで未設定です");

  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey),
  });
  await saveSubscription(sub);

  const res = await fetch("/api/notifications/preferences", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pushReminders: true }),
  });
  if (!res.ok) throw new Error("通知の登録に失敗しました");
  return "on";
}

export async function sendTestPush() {
  const sub = await currentSubscription();
  const res = await fetch("/api/notifications/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: sub?.endpoint }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? "テスト通知を送信できませんでした");
  }
}

/** Clears a reminder still on screen once its dose is recorded in the app. */
export async function closeDoseNotification(tag: string) {
  if (!("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const shown = (await reg?.getNotifications?.({ tag })) ?? [];
  shown.forEach((n) => n.close());
}
