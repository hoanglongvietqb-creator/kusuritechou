// Take over at once, so an installed app does not keep running old reminder code.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(saveEmergencyPage().catch(() => {}));
});
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// Only the emergency numbers work offline. Nothing personal is ever saved here.
const EMERGENCY = "/emergency";
const OFFLINE_CACHE = "emergency";

async function saveEmergencyPage() {
  const page = await fetch(EMERGENCY, { cache: "no-store" });
  if (!page.ok || page.redirected) return;
  const html = await page.clone().text();
  const assets = [
    ...new Set(html.match(/\/_next\/static\/[^"'\\\s]+\.(?:css|js)/g) ?? []),
  ];
  const cache = await caches.open(OFFLINE_CACHE);
  // Assets first, so that a saved page always has its styles.
  await cache.addAll(assets);
  await cache.put(EMERGENCY, page);
  const current = new Set([EMERGENCY, ...assets]);
  for (const request of await cache.keys()) {
    if (!current.has(new URL(request.url).pathname)) await cache.delete(request);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const saved = await caches.match(EMERGENCY);
        if (!saved) return Response.error();
        return url.pathname === EMERGENCY ? saved : Response.redirect(EMERGENCY);
      })
    );
    event.waitUntil(saveEmergencyPage().catch(() => {}));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      fetch(request).catch(
        async () =>
          (await caches.match(request, { ignoreSearch: true })) ?? Response.error()
      )
    );
  }
});

self.addEventListener("push", (event) => {
  let data = { title: "くらしノート", body: "", url: "/" };
  try {
    data = { ...data, ...event.data?.json() };
  } catch {
    data.body = event.data.text();
  }

  // Every push must show something, or iOS revokes the subscription.
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      // A repeat replaces the previous reminder for the same dose, but still alerts.
      tag: data.tag || "general",
      renotify: true,
      requireInteraction: !!data.dose,
      vibrate: [200, 100, 200],
      // Not every platform shows buttons (tapping the notification always works).
      actions: data.dose
        ? [
            { action: "taken", title: data.labels?.taken || "服用済み" },
            { action: "snooze", title: data.labels?.snooze || "10分後に再通知" },
          ]
        : [],
      data: { url: data.url || "/", dose: data.dose, title: data.title },
    })
  );
});

async function openApp(url) {
  const list = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  const open = list.find((c) => new URL(c.url).pathname === url);
  if (open) return open.focus();
  return self.clients.openWindow(url);
}

// Returns whether the server accepted it.
async function postDose(dose, path, extra) {
  const { medicationId, slotDate, slotTime } = dose;
  try {
    const res = await fetch(`/api/medications/${medicationId}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotDate, slotTime, ...extra }),
    });
    // A signed-out request is redirected to the login page.
    if (res.redirected) return false;
    return res.ok || (await res.json()).error === "already_taken";
  } catch {
    return false; // offline
  }
}

async function snooze(dose) {
  if (await postDose(dose, "snooze", { minutes: 10 })) return;
  await self.registration.showNotification("再通知を設定できませんでした", {
    body: "タップしてアプリで確認してください。",
    icon: "/icons/icon-192.png",
    tag: "record-failed",
    renotify: true,
    data: { url: "/medications" },
  });
}

async function markTaken(dose) {
  if (await postDose(dose, "log")) return;
  await self.registration.showNotification("まだ記録されていません", {
    body: "タップしてアプリで確認・記録してください。",
    icon: "/icons/icon-192.png",
    tag: "record-failed",
    renotify: true,
    data: { url: "/medications" },
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { url, dose } = event.notification.data ?? {};
  const action =
    dose && event.action === "taken"
      ? markTaken(dose)
      : dose && event.action === "snooze"
        ? snooze(dose)
        : openApp(url || "/");
  event.waitUntil(action);
});
