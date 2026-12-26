"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Check, Download, Share, Smartphone } from "lucide-react";
import { buttonClass } from "@/components/ui/button-styles";
import {
  getPwaInstalledSnapshot,
  getPwaPromptSnapshot,
  promptPwaInstall,
  subscribePwaInstall,
} from "./pwa-client";

function isStandaloneMode(): boolean {
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return media || iosStandalone;
}

function isIOSDevice(): boolean {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  // iPadOS 13+ reports a desktop Mac user agent; touch support gives it away.
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function subscribeStandalone(onChange: () => void): () => void {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

function subscribeNothing(): () => void {
  return () => {};
}

/** Settings → Install app: install button where supported, illustrated steps elsewhere. */
export function InstallAppCard() {
  const [message, setMessage] = useState<string | null>(null);
  const promptAvailable = useSyncExternalStore(
    subscribePwaInstall,
    getPwaPromptSnapshot,
    () => false,
  );
  const installedThisSession = useSyncExternalStore(
    subscribePwaInstall,
    getPwaInstalledSnapshot,
    () => false,
  );
  const standalone = useSyncExternalStore(subscribeStandalone, isStandaloneMode, () => false);
  const isIOS = useSyncExternalStore(subscribeNothing, isIOSDevice, () => false);

  async function handleInstall() {
    const outcome = await promptPwaInstall();
    if (outcome === "accepted") {
      setMessage(
        "Expense Tracker is installed — open it from your home screen or app launcher.",
      );
    } else if (outcome === "dismissed") {
      setMessage("No problem. You can install any time from here.");
    }
  }

  const installed = standalone || installedThisSession;

  return (
    <div className="rounded-2xl border border-line bg-[#1a1c1f] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <Image
            src="/icons/icon-192.png"
            alt="Expense Tracker app icon"
            width={56}
            height={56}
            unoptimized
            className="size-14 shrink-0 rounded-[18px] shadow-[0_10px_22px_-12px_rgba(17, 18, 20,0.65)]"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">Expense Tracker on your home screen</p>
            <p className="mt-1 text-xs leading-5 text-ink-soft">
              Full-screen app window, quick launch, and a friendly offline screen when the
              connection drops. Signing in and syncing still need the internet.
            </p>
          </div>
        </div>

        {installed ? (
          <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-forest/[0.08] px-3.5 py-2 text-[13px] font-bold text-forest">
            <Check className="size-4" aria-hidden="true" />
            {standalone ? "Installed on this device" : "Added to your device"}
          </span>
        ) : promptAvailable ? (
          <button type="button" onClick={handleInstall} className={buttonClass("primary", "md", "shrink-0")}>
            <Download className="size-4" aria-hidden="true" /> Install app
          </button>
        ) : null}
      </div>

      {!installed && !promptAvailable ? (
        isIOS ? (
          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-paper px-4 py-3.5 text-[13px] leading-5 text-ink-soft">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#1a1c1f] text-forest shadow-sm">
              <Share className="size-4" aria-hidden="true" />
            </span>
            <p>
              <span className="font-semibold text-ink">On iPhone or iPad:</span> open this page in
              Safari, tap the <span className="font-semibold text-ink">Share</span> button, then
              choose <span className="font-semibold text-ink">Add to Home Screen</span>.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-paper px-4 py-3.5 text-[13px] leading-5 text-ink-soft">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#1a1c1f] text-forest shadow-sm">
              <Smartphone className="size-4" aria-hidden="true" />
            </span>
            <p>
              <span className="font-semibold text-ink">On Android or desktop:</span> open your
              browser menu (<span aria-hidden="true">⋮</span> or <span aria-hidden="true">⋯</span>)
              and choose <span className="font-semibold text-ink">Install app</span> or{" "}
              <span className="font-semibold text-ink">Add to Home Screen</span>. On iPhone and
              iPad, use Safari → Share → Add to Home Screen.
            </p>
          </div>
        )
      ) : null}

      {message ? (
        <p role="status" className="mt-3 text-xs font-semibold text-forest">
          {message}
        </p>
      ) : null}
    </div>
  );
}
