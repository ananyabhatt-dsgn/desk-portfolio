"use client";

import { TRACK, toggleMusic, useMusicPlaying, useMusicProgress } from "@/lib/music";
import styles from "./IpodScreen.module.css";
import deskStyles from "./DeskScene.module.css";

// The iPod screen as a live layer (master doc item 11). Off at rest (the photo's black
// glass shows); it lights up on hover or focus (feedforward, §7) and stays lit while music
// plays. Laid out like a real iPod's now-playing screen (16 Nov, Ananya: the earlier
// paper card looked pasted on): set inside the glass with a black border, a status bar
// (play / pause glyph, battery), the default "no artwork" tile (a black music note on a
// grey square; no album art exists for the track), title, composer and a progress bar.
// No "my current fav" label (16 Nov, Ananya: it isn't her favourite song).
const CREDIT = "3D model by Guy in a Poncho, CC BY";

export function IpodScreen() {
  const playing = useMusicPlaying();
  const progress = useMusicProgress();
  return (
    <div className={styles.screen} data-playing={playing} aria-hidden="true">
      <div className={styles.status}>
        <svg viewBox="0 0 10 10" className={styles.glyph}>
          {playing ? <path d="M2 1.5h2v7H2zM6 1.5h2v7H6z" /> : <path d="M2.5 1.2v7.6L9 5z" />}
        </svg>
        <svg viewBox="0 0 16 8" className={styles.battery}>
          <rect x="0.6" y="0.6" width="13" height="6.8" rx="1.2" className={styles.batteryCase} />
          <rect x="14" y="2.6" width="1.6" height="2.8" rx="0.5" />
          <rect x="2" y="2" width="8.4" height="4" rx="0.5" />
        </svg>
      </div>
      <div className={styles.art}>
        <svg viewBox="0 0 24 24">
          <path d="M9 17.5V6.2l10-2.2v11.3" className={styles.noteStem} />
          <path d="M9 8.6l10-2.2" className={styles.noteStem} />
          <ellipse cx="6.6" cy="17.6" rx="2.6" ry="2.1" transform="rotate(-20 6.6 17.6)" />
          <ellipse cx="16.6" cy="15.4" rx="2.6" ry="2.1" transform="rotate(-20 16.6 15.4)" />
        </svg>
      </div>
      <div className={styles.text}>
        <div className={`${styles.line} ${styles.title}`}>
          <span>{TRACK.title}</span>
        </div>
        <div className={`${styles.line} ${styles.artist}`}>
          <span>{TRACK.artist}</span>
        </div>
      </div>
      {/* The player model's credit (16 Dec, Ananya: on the screen, seen whenever it is lit): it
          takes turns with the song, running once across the screen as a real iPod scrolls a long
          name; a hover starts with it */}
      <div className={styles.credit}>
        <span>{CREDIT}</span>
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
