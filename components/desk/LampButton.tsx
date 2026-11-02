"use client";

import { LAMP_BASE_HIT, LAMP_SHADE } from "@/lib/desk-layout";
import { switchTheme, useTheme } from "@/lib/useTheme";
import styles from "./DeskScene.module.css";

// The desk lamp as the theme switch (master doc §5 and §7). Lamp off = light theme,
// on = dark. This is the round clickable base; the lamp picture is drawn by the desk.
// The light burst starts at the lamp shade, just off the top of the screen.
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
        const u = window.innerWidth / 1280;
        switchTheme({ x: LAMP_SHADE.x * u, y: LAMP_SHADE.y * u });
      }}
      style={{
        inset: "auto",
        left: `calc(${cx - r} * var(--u))`,
        top: `calc(${cy - r} * var(--u))`,
        width: `calc(${r * 2} * var(--u))`,
        height: `calc(${r * 2} * var(--u))`,
        borderRadius: "50%",
      }}
    />
  );
}
