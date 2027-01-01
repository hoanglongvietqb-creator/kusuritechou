// Take over at once, so an installed app does not keep running old reminder code.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = { title: "クスリ飲み手帳", body: "", url: "/" };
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
      actions: data.dose ? [{ action: "taken", title: "服用済み" }] : [],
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

async function markTaken(dose) {
  let recorded = false;
  try {
    const res = await fetch(`/api/medications/${dose.medicationId}/log`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotDate: dose.slotDate, slotTime: dose.slotTime }),
    });
    // A signed-out request is redirected to the login page.
    if (!res.redirected) {
      recorded = res.ok || (await res.json()).error === "already_taken";
    }
  } catch {
    // offline
  }
  if (recorded) return;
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
  event.waitUntil(
    event.action === "taken" && dose ? markTaken(dose) : openApp(url || "/")
  );
});
