import { signOut } from "next-auth/react";

/** Stop this device from receiving the account's medication notifications. */
async function removePushFromDevice() {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager?.getSubscription();
  if (!subscription) return;
  // Once unsubscribed here, the server also drops the endpoint on its next
  // send, so a failed request must not keep the user signed in.
  await fetch("/api/notifications/subscribe", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: subscription.endpoint }),
  }).catch(() => {});
  await subscription.unsubscribe();
}

export async function signOutDevice() {
  await removePushFromDevice().catch((e) => console.error("push cleanup", e));
  await signOut({ redirect: false });
  // Full page load, so no health data stays in memory.
  window.location.replace("/login");
}
