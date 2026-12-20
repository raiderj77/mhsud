"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Installation is a convenience promotion, so it belongs only on the neutral
// home page. It must never compete with an assessment, result, safety-plan, or
// crisis task for attention.
const INSTALL_PROMPT_ALLOWED_ROUTES = new Set(["/"]);

function isInstallPromptAllowedRoute(pathname: string) {
  return INSTALL_PROMPT_ALLOWED_ROUTES.has(pathname);
}

export function AppInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      if (!isInstallPromptAllowedRoute(window.location.pathname)) return;
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") setIsInstalled(true);
    } finally {
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  if (
    isInstalled ||
    !isInstallPromptAllowedRoute(pathname) ||
    !showPrompt ||
    !deferredPrompt
  ) return null;

  return (
    <div
      className="mx-auto w-full max-w-5xl px-4 pb-10 pt-3 sm:px-6"
      role="region"
      aria-labelledby="app-install-title"
    >
      <div className="rounded-2xl border border-violet-200 bg-violet-50 dark:border-violet-900/70 dark:bg-violet-950/30">
        <div className="flex flex-col items-start gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/50 sm:flex">
            <span className="text-2xl" aria-hidden="true">📱</span>
          </div>

          <div className="flex-1 min-w-0">
            <h3 id="app-install-title" className="font-semibold text-neutral-900 dark:text-white mb-1">
              Install MindCheck Tools
            </h3>
            <p className="text-base text-neutral-600 dark:text-neutral-300">
              Add MindCheck Tools to your home screen for quick access. Screening tools still require an internet connection.
            </p>
          </div>

          <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
            <button
              onClick={handleDismiss}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-sand-100 dark:bg-night-700 hover:bg-sand-200 dark:hover:bg-night-600 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500"
              type="button"
              aria-label="Not now"
            >
              Not now
            </button>

            <button
              onClick={handleInstall}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-br from-sage-700 to-sage-800 hover:from-sage-800 hover:to-sage-900 transition-all duration-200 shadow-md hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              type="button"
              aria-label="Install MindCheck Tools app"
            >
              Install
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
