"use client";

import { LAMP_BASE_HIT, LAMP_SHADE, LAMP_SHADE_MOBILE } from "@/lib/desk-layout";
import { isPhone, sceneOffsetX, sceneOffsetY, sceneUnit } from "@/lib/viewport";
import { switchTheme, useTheme } from "@/lib/useTheme";
import styles from "./DeskScene.module.css";

// The desk lamp as the theme switch (master doc §5 and §7). Lamp off = light theme,
// on = dark. This is the round clickable base; the lamp picture is drawn by the desk.
// The light burst starts at the lamp shade, just off the top of the screen. On the phone the
// photo is smaller (--lamp-k), so the round base is too.
export default function LampButton() {
  const label = useTheme() === "dark" ? "Turn lamp off" : "Turn lamp on";
  const { cx, cy, r } = LAMP_BASE_HIT;
  return (
    <button
      type="button"
      className={styles.hit}
      aria-label={label}
      data-hit
      data-tooltip="Turn lamp on"
      data-tooltip-dark="Turn lamp off"
      onClick={() => {
        const u = sceneUnit();
        const shade = isPhone() ? LAMP_SHADE_MOBILE : LAMP_SHADE;
        switchTheme({ x: sceneOffsetX() + shade.x * u, y: sceneOffsetY() + shade.y * u });
      }}
      style={{
        inset: "auto",
        left: `calc(${cx - r} * var(--lamp-k) * var(--u))`,
        top: `calc(${cy - r} * var(--lamp-k) * var(--u))`,
        width: `calc(${r * 2} * var(--lamp-k) * var(--u))`,
        height: `calc(${r * 2} * var(--lamp-k) * var(--u))`,
        borderRadius: "50%",
      }}
    />
  );
}
