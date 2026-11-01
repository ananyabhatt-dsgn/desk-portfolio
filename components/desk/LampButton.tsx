"use client";

import { LAMP_BASE_HIT } from "@/lib/desk-layout";
import { useTheme } from "@/lib/useTheme";
import styles from "./DeskScene.module.css";

// The desk lamp as a control (master doc §5 and §7). Lamp off = light theme, on = dark.
// Clicking it to switch the theme comes in Step 8; hover only lifts it.
// This is the round clickable base; the lamp picture is drawn by the desk.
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
