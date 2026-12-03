import DeskObject from "./desk/DeskObject";
import CuttingMat from "./desk/CuttingMat";
import PillButton from "./desk/PillButton";
import desk from "./desk/DeskScene.module.css";
import styles from "./NotFoundDesk.module.css";

// The page-not-found page (16 Nov, Ananya chose the handwritten index card): the desk with
// nothing on it but one ruled index card in her handwriting font, and "back to my desk",
// a link to the real desk (open at rest, since a lone arrow here wouldn't say where it goes).
// The desk under it is the rendered one, day and night (3 Dec).
export default function NotFoundDesk() {
  return (
    <main className={desk.desk}>
      <div className={desk.wood} aria-hidden="true" />
      <div className={`${desk.wood} ${desk.woodNight}`} aria-hidden="true" />
      <div className={`${desk.mat} ${desk.desktopOnly}`} aria-hidden="true">
        <CuttingMat widthCm={60} heightCm={45} pxPerCm={19.4} labelEvery={1} />
      </div>
      <div className={`${desk.mat} ${desk.mobileOnly}`} aria-hidden="true">
        <CuttingMat widthCm={45} heightCm={60} pxPerCm={14.4} labelEvery={2} />
      </div>
      {/* The rendered desk, as on the home page (3 Dec: the drawn desk had the old colours) */}
      <img className={`${desk.render} ${desk.desktopOnly}`} src="/render/bg.webp" alt="" aria-hidden="true" />
      <img className={`${desk.render} ${desk.renderNight} ${desk.desktopOnly}`} src="/render/bg-night.webp" alt="" aria-hidden="true" loading="lazy" />
      <img className={`${desk.render} ${desk.renderPhone} ${desk.mobileOnly}`} src="/render/bg-phone.webp" alt="" aria-hidden="true" loading="lazy" />
      <img className={`${desk.render} ${desk.renderPhone} ${desk.renderNight} ${desk.mobileOnly}`} src="/render/bg-phone-night.webp" alt="" aria-hidden="true" loading="lazy" />

      <DeskObject
        at={{ x: 430, y: 250, w: 420, h: 250, rotation: -3, layer: 3 }}
        atMobile={{ x: 45, y: 290, w: 300, h: 180, rotation: -3, layer: 3 }}
        elevation="soft"
      >
        <div className={styles.card}>
          <h1 className={styles.note}>Hmm, this page isn&rsquo;t on my desk.</h1>
        </div>
      </DeskObject>

      <DeskObject at={{ x: 616, y: 560, w: 48, h: 48, rotation: 0, layer: 7 }} atMobile={{ x: 171, y: 530, w: 48, h: 48, rotation: 0, layer: 7 }}>
        <PillButton label="back to my desk" name="Back to my desk" arrow="left" href="/" cue />
      </DeskObject>
    </main>
  );
}
