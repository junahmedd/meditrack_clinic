import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Trigger light tactile haptic feedback on supported Android devices.
 * Safely no-ops on desktop or iOS browsers that omit navigator.vibrate.
 */
export function triggerHaptic(durationMs = 8): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore vibration errors on restricted devices
  }
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

/**
 * Hook to manage Android PWA installation & standalone detection.
 */
export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      (window.navigator as any)?.standalone === true
    );
  });

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    const mediaQuery = window.matchMedia?.("(display-mode: standalone)");
    const handleDisplayChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsInstalled(true);
    };
    mediaQuery?.addEventListener?.("change", handleDisplayChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      mediaQuery?.removeEventListener?.("change", handleDisplayChange);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    try {
      triggerHaptic(12);
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setIsInstalled(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  return {
    canInstall: !!deferredPrompt && !isInstalled,
    isInstalled,
    promptInstall,
  };
}

interface UseAndroidBackOptions {
  activeTab: string;
  defaultTab?: string;
  onNavigateBackToDefault: () => void;
  hasOpenOverlay: boolean;
  onCloseTopOverlay: () => void;
}

/**
 * Synchronizes React tab & modal/drawer state with browser History API
 * so Android's hardware/gesture Back button closes overlays first and returns
 * to the Home tab before exiting the app.
 */
export function useAndroidBackNavigation({
  activeTab,
  defaultTab = "dashboard",
  onNavigateBackToDefault,
  hasOpenOverlay,
  onCloseTopOverlay,
}: UseAndroidBackOptions) {
  const isHandlingPopStateRef = useRef(false);
  const pushedOverlayRef = useRef(false);
  const pushedTabRef = useRef(false);

  // Push history entry when an overlay (modal/drawer/sheet) opens
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (hasOpenOverlay && !pushedOverlayRef.current && !isHandlingPopStateRef.current) {
      window.history.pushState({ meditrackLayer: "overlay" }, "");
      pushedOverlayRef.current = true;
    } else if (!hasOpenOverlay && pushedOverlayRef.current) {
      pushedOverlayRef.current = false;
    }
  }, [hasOpenOverlay]);

  // Push history entry when navigating away from default Home tab
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (activeTab !== defaultTab && !pushedTabRef.current && !isHandlingPopStateRef.current) {
      window.history.pushState({ meditrackLayer: "tab", tab: activeTab }, "");
      pushedTabRef.current = true;
    } else if (activeTab === defaultTab && pushedTabRef.current) {
      pushedTabRef.current = false;
    }
  }, [activeTab, defaultTab]);

  // Handle Android hardware/gesture back button (popstate)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePopState = () => {
      isHandlingPopStateRef.current = true;
      if (hasOpenOverlay) {
        pushedOverlayRef.current = false;
        triggerHaptic(6);
        onCloseTopOverlay();
      } else if (activeTab !== defaultTab) {
        pushedTabRef.current = false;
        triggerHaptic(6);
        onNavigateBackToDefault();
      }
      setTimeout(() => {
        isHandlingPopStateRef.current = false;
      }, 50);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [hasOpenOverlay, onCloseTopOverlay, activeTab, defaultTab, onNavigateBackToDefault]);
}
