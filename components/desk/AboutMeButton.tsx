import styles from "./AboutMeButton.module.css";

// "About me" control at rest (master doc Open decisions item 12): a 48px circle with a
// drawn up arrow. Expanding into the "about me" pill and the move to the notice board
// come in later steps.
export default function AboutMeButton() {
  return (
    <button type="button" className={styles.button} aria-label="About me">
      <svg viewBox="0 0 24 24" className={styles.arrow} aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
