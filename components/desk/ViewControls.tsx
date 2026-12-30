"use client";

import { toggleMusic, useMusicPlaying } from "@/lib/music";
import { prepareTheme, switchTheme, useTheme } from "@/lib/useTheme";
import styles from "./ViewControls.module.css";

// Controls shared by every full-screen and zoom view (master doc Global rules):
// settings top left, × top right. Round paper buttons with an ink outline and the hard
// shadow, lifting on hover or focus (§4).

export function CloseButton({ className = "", onClick }: { className?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`${className} ${styles.round} ${styles.close}`}
      aria-label="Close (Esc)"
      data-tooltip="Close (Esc)"
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}

// Settings (master doc Components, §7): state shown by the icon's shape.
// Where the lamp is in view (the notice board), only the speaker shows.
export function Settings({ className = "", bulb = true, ...rest }: { className?: string; bulb?: boolean; "data-state"?: string }) {
  return (
    <div className={`${className} ${styles.settings}`} {...rest}>
      <MusicButton />
      {bulb && <BulbButton />}
    </div>
  );
}

// The speaker: sound waves while music plays, a cross while it is off
export function MusicButton() {
  const playing = useMusicPlaying();
  const label = playing ? "Music off" : "Music on";
  return (
    <button type="button" className={styles.round} aria-label={label} data-tooltip={label} onClick={toggleMusic}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
        {playing ? <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );
}

// The bulb: outline in the light theme (lamp off), filled in the dark theme (lamp on).
// Where the lamp isn't in view, it is the switch, and the light burst starts from it.
function BulbButton() {
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      className={styles.round}
      aria-label={dark ? "Light mode" : "Dark mode"}
      data-tooltip="Dark mode"
      data-tooltip-dark="Light mode"
      onPointerEnter={() => void prepareTheme()}
      onFocus={() => void prepareTheme()}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        switchTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2v.5h5v-.5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"
          className={dark ? styles.filled : undefined}
        />
        <path d="M9.5 19h5M10.5 21.5h3" />
      </svg>
    </button>
  );
}
