"use client";

import { useEffect, useState } from "react";

/** Explains why the app opened here; see the offline handling in sw.js. */
export function OfflineNote() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
      インターネットにつながっていないため、電話番号だけを表示しています。
    </p>
  );
}
