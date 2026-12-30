"use client";

import { LAMP_HIT, LAMP_HIT_MOBILE, LAMP_SHADE, LAMP_SHADE_MOBILE } from "@/lib/desk-layout";
import { isPhone, sceneOffsetX, sceneOffsetY, sceneUnit } from "@/lib/viewport";
import { prepareTheme, switchTheme, useTheme } from "@/lib/useTheme";
import styles from "./DeskScene.module.css";

// The desk lamp as the theme switch (master doc §5 and §7). Lamp off = light theme,
// on = dark. The clickable area is a rounded strip over the base, arm and shade; the lamp
// picture is drawn by the desk. The light burst starts at the shade. On the phone the lamp
// is smaller (--lamp-k), so the strip is too.
export default function LampButton() {
  const label = useTheme() === "dark" ? "Turn lamp off" : "Turn lamp on";
  const desk = strip(LAMP_HIT, "d");
  const phone = strip(LAMP_HIT_MOBILE, "m");
  return (
    <button
      type="button"
      aria-label={label}
      data-hit
      data-tooltip="Turn lamp on"
      data-tooltip-dark="Turn lamp off"
      onPointerEnter={() => void prepareTheme()}
      onFocus={() => void prepareTheme()}
      onClick={() => {
        const u = sceneUnit();
        const shade = isPhone() ? LAMP_SHADE_MOBILE : LAMP_SHADE;
        switchTheme({ x: sceneOffsetX() + shade.x * u, y: sceneOffsetY() + shade.y * u });
      }}
      // both strips go in as variables; the stylesheet picks the phone one on a phone
      className={`${styles.hit} ${styles.lampHit}`}
      style={{ ...desk, ...phone } as React.CSSProperties}
    />
  );
}

// A rounded strip between two end centres, as CSS variables (--d-left, --d-top, ...)
function strip({ ax, ay, bx, by, r }: typeof LAMP_HIT, k: string) {
  const len = Math.hypot(bx - ax, by - ay) + 2 * r;
  const turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const cx = (ax + bx) / 2;
  const cy = (ay + by) / 2;
  return {
    [`--${k}-left`]: `calc(${cx - len / 2} * var(--lamp-k) * var(--u))`,
    [`--${k}-top`]: `calc(${cy - r} * var(--lamp-k) * var(--u))`,
    [`--${k}-w`]: `calc(${len} * var(--lamp-k) * var(--u))`,
    [`--${k}-h`]: `calc(${r * 2} * var(--lamp-k) * var(--u))`,
    [`--${k}-turn`]: `${turn}deg`,
  };
}
