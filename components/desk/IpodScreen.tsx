"use client";

import { TRACK, toggleMusic, useMusicPlaying, useMusicProgress } from "@/lib/music";
import styles from "./IpodScreen.module.css";
import deskStyles from "./DeskScene.module.css";

// The iPod screen as a live layer (master doc item 11). Dark at rest; it lights up on
// hover or focus, showing the play glyph and "my current fav" (feedforward, §7), and
// stays lit while music plays, with the track name and a progress bar. Abstract cover
// art, never a real album cover. Sits over the photo's blank screen.
export function IpodScreen() {
  const playing = useMusicPlaying();
  const progress = useMusicProgress();
  return (
    <div className={styles.screen} data-playing={playing} aria-hidden="true">
      <div className={styles.top}>
        <svg viewBox="0 0 10 10" className={styles.glyph}>
          {playing ? <path d="M2 1.5h2v7H2zM6 1.5h2v7H6z" /> : <path d="M2.5 1.2v7.6L9 5z" />}
        </svg>
        <span>my current fav</span>
      </div>
      <svg viewBox="0 0 40 40" className={styles.art}>
        <rect width="40" height="40" style={{ fill: "var(--ink-fixed)" }} />
        <circle cx="25" cy="15" r="10" style={{ fill: "var(--highlighter-orange)" }} />
        <rect x="0" y="26" width="40" height="5" style={{ fill: "var(--highlighter-pink)" }} />
        <rect x="0" y="33" width="40" height="3" style={{ fill: "var(--highlighter-yellow)" }} />
      </svg>
      <div className={styles.track}>
        <span>{TRACK.title}</span>
      </div>
      <div className={`${styles.track} ${styles.artist}`}>
        <span>{TRACK.artist}</span>
      </div>
      <div className={styles.bar}>
        <span style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}

// The whole iPod is the play / pause control (any visible part, even when swept aside)
export function IpodButton() {
  const label = useMusicPlaying() ? "Pause music" : "Play music";
  return (
    <button type="button" className={deskStyles.hit} aria-label={label} data-tooltip={label} data-hit onClick={toggleMusic} />
  );
}
