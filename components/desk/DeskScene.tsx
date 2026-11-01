import { DESK } from "@/lib/desk-layout";
import AboutMeButton from "./AboutMeButton";
import CuttingMat from "./CuttingMat";
import DeskObject from "./DeskObject";
import FolderStack from "./FolderStack";
import Highlighter from "./Highlighter";
import IdCard from "./IdCard";
import LampButton from "./LampButton";
import styles from "./DeskScene.module.css";

// The desk: procedural wood with the cutting mat on top (master doc §1), and every
// desk object at its docs/layout-data.md position. The scene scales with the
// viewport width (1280px desktop frame, 390px mobile frame).
// Clickable objects lift with a hard offset shadow; decorative ones sit with a soft one.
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

      {/* Desktop objects. The mobile desk is recomposed in Step 10. */}
      <div className={styles.desktopOnly}>
        <DeskObject at={DESK.earphones} elevation="soft">
          <img src="/assets/earphones.png" alt="" />
        </DeskObject>
        <DeskObject at={DESK.hlY} elevation="soft">
          <Highlighter colour="var(--highlighter-yellow)" />
        </DeskObject>
        <DeskObject at={DESK.hlP} elevation="soft">
          <Highlighter colour="var(--highlighter-pink)" />
        </DeskObject>
        <DeskObject at={DESK.hlO} elevation="soft">
          <Highlighter colour="var(--highlighter-orange)" />
        </DeskObject>
        <DeskObject at={DESK.folders} elevation="lift">
          <FolderStack />
        </DeskObject>
        <DeskObject
          at={DESK.idcard}
          elevation="lift"
          control={<button type="button" className={styles.hit} aria-label="Open ID card" data-tooltip="Open ID card" data-hit />}
        >
          <IdCard />
        </DeskObject>
        <DeskObject
          at={DESK.ipod}
          elevation="lift"
          control={<button type="button" className={styles.hit} aria-label="Play music" data-tooltip="Play music" data-hit />}
        >
          <img src="/assets/ipod-sticker.png" alt="" />
        </DeskObject>
        <DeskObject at={DESK.lamp} elevation="lift" control={<LampButton />}>
          <img src="/assets/lamp-desk-sticker.png" alt="" />
        </DeskObject>
        {/* The pill carries its own shadow and lift (AboutMeButton.module.css) */}
        <DeskObject at={DESK.about}>
          <AboutMeButton />
        </DeskObject>
      </div>
    </main>
  );
}
