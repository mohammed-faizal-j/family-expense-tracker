"use client";

import { useEffect } from "react";
import "./pwa-client";

/**
 * Mounted once in the root layout. Registers the service worker (production
 * only, so `next dev` never serves stale build chunks) and ensures the install
 * prompt listener is active on every page.
 */
export function PwaManager() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch((error: unknown) => {
          console.error("Expense Tracker: service worker registration failed", error);
        });
    };

    if (document.readyState === "complete") {
      register();
      return;
    }

    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
