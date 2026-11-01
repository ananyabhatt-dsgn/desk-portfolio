import CuttingMat from "./CuttingMat";
import styles from "./DeskScene.module.css";

// The desk: procedural wood with the cutting mat on top (master doc §1).
// Positions are scene px from docs/layout-data.md; the scene scales with the
// viewport width (1280px desktop frame, 390px mobile frame).
export default function DeskScene() {
  return (
    <main className={styles.desk}>
      <div className={styles.wood} aria-hidden="true" />
      <div className={`${styles.wood} ${styles.woodNight}`} aria-hidden="true" />

      <div className={`${styles.mat} ${styles.desktopOnly}`}>
        <CuttingMat widthCm={60} heightCm={45} pxPerCm={19.4} labelEvery={1} />
      </div>
      <div className={`${styles.mat} ${styles.mobileOnly}`}>
        <CuttingMat widthCm={45} heightCm={60} pxPerCm={14.4} labelEvery={2} />
      </div>
    </main>
  );
}
