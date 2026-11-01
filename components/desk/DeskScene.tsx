import { DESK } from "@/lib/desk-layout";
import AboutMeButton from "./AboutMeButton";
import CuttingMat from "./CuttingMat";
import DeskObject from "./DeskObject";
import FolderStack from "./FolderStack";
import Highlighter from "./Highlighter";
import IdCard from "./IdCard";
import styles from "./DeskScene.module.css";

// The desk: procedural wood with the cutting mat on top (master doc §1), and every
// desk object at its docs/layout-data.md position. The scene scales with the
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

      {/* Desktop objects. The mobile desk is recomposed in Step 10. */}
      <div className={styles.desktopOnly}>
        <DeskObject at={DESK.earphones}>
          <img src="/assets/earphones.png" alt="" />
        </DeskObject>
        <DeskObject at={DESK.hlY}>
          <Highlighter colour="var(--highlighter-yellow)" />
        </DeskObject>
        <DeskObject at={DESK.hlP}>
          <Highlighter colour="var(--highlighter-pink)" />
        </DeskObject>
        <DeskObject at={DESK.hlO}>
          <Highlighter colour="var(--highlighter-orange)" />
        </DeskObject>
        <DeskObject at={DESK.folders}>
          <FolderStack />
        </DeskObject>
        <DeskObject at={DESK.idcard}>
          <IdCard />
        </DeskObject>
        <DeskObject at={DESK.ipod}>
          <img src="/assets/ipod.png" alt="iPod" />
        </DeskObject>
        <DeskObject at={DESK.lamp}>
          <img src="/assets/lamp-desk.png" alt="Desk lamp" />
        </DeskObject>
        <DeskObject at={DESK.about}>
          <AboutMeButton />
        </DeskObject>
      </div>
    </main>
  );
}
