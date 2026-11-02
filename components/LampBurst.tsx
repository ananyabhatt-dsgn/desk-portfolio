"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { SWITCH_EVENT, followSystemTheme, type SwitchEvent } from "@/lib/useTheme";
import styles from "./LampBurst.module.css";

// The light burst (master doc §5, lighting accent 1). Switching the lamp on, a warm light
// expands from the lamp shade (or the settings bulb) to fill the scene in 0.9s while the
// colours cross-fade; switching off, it contracts back into it in 0.7s. Decorative only:
// it never takes a click. None under reduced motion, just the 150ms cross-fade.
// Also keeps following the system setting until the visitor has picked a theme.

type Burst = SwitchEvent & { id: number; r: number };

export default function LampBurst() {
  const [burst, setBurst] = useState<Burst | null>(null);

  useEffect(() => followSystemTheme(), []);

  useEffect(() => {
    let id = 0;
    const onSwitch = (e: Event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const { on, x, y } = (e as CustomEvent<SwitchEvent>).detail;
      // big enough to reach the farthest corner of the screen
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 1.15;
      setBurst({ id: ++id, on, x, y, r });
    };
    window.addEventListener(SWITCH_EVENT, onSwitch);
    return () => window.removeEventListener(SWITCH_EVENT, onSwitch);
  }, []);

  if (!burst) return null;
  return (
    <div
      key={burst.id}
      className={styles.burst}
      data-on={burst.on}
      aria-hidden="true"
      style={{ left: burst.x - burst.r, top: burst.y - burst.r, width: burst.r * 2, height: burst.r * 2 } as CSSProperties}
      onAnimationEnd={() => setBurst((b) => (b?.id === burst.id ? null : b))}
    />
  );
}
