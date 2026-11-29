"use client";

import { useEffect, useState } from "react";

// Rendered-images test (30 Nov): whether to load the night renders yet. They are only seen
// with the lamp on, so a first visit by day doesn't download them up front: they load at
// once if the desk opens at night, otherwise quietly a few seconds after the page has
// settled (so they are ready before anyone reaches the lamp), or the moment the lamp is
// switched on. Once loaded they stay.
export function useNightRenders() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme === "dark") {
      setReady(true);
      return;
    }
    const observer = new MutationObserver(() => root.dataset.theme === "dark" && setReady(true));
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const later = () => setReady(true);
    const start = () => window.setTimeout(later, 2500);
    let timer: number | undefined;
    if (document.readyState === "complete") timer = start();
    else window.addEventListener("load", () => (timer = start()), { once: true });
    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, []);
  return ready;
}
