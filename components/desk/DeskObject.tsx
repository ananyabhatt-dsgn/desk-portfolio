import type { CSSProperties, ReactNode } from "react";
import type { Placement } from "@/lib/desk-layout";
import styles from "./DeskScene.module.css";

// Places one object on the desk at its layout-data position, rotation and layer.
// atMobile: its place on the phone desk (390 × 844 frame), if it differs.
// settle: where it is in the loading settle (lib/useSettle.ts): waiting to arrive,
// landing, or (undefined) at rest.
//
// elevation (master doc §4):
//   "lift" - interactive: hard offset shadow, lifts on hover or focus of its control,
//            presses flat when pressed
//   "soft" - decorative: soft shadow, no reaction
// The shadow layer is never rotated, so every shadow falls to the bottom left (light from
// the top right) whatever the object's rotation. The control (the real button) sits in
// its own layer outside the shadow, so its focus ring doesn't cast a shadow.
export default function DeskObject({
  at,
  atMobile,
  children,
  control,
  elevation,
  className = "",
  inert,
  settle,
  edit,
}: {
  at: Placement;
  atMobile?: Placement;
  children: ReactNode;
  control?: ReactNode;
  elevation?: "lift" | "soft";
  className?: string;
  inert?: boolean; // out of reach (no clicks, no keyboard) while a folder is open
  settle?: "pending" | "landing";
  edit?: string; // its name in the layout editor (LayoutEditor.tsx)
}) {
  const style = (
    atMobile
      ? {
          "--xd": at.x,
          "--yd": at.y,
          "--wd": at.w,
          "--hd": at.h,
          "--rd": `${at.rotation}deg`,
          "--xm": atMobile.x,
          "--ym": atMobile.y,
          "--wm": atMobile.w,
          "--hm": atMobile.h,
          "--rm": `${atMobile.rotation}deg`,
          zIndex: at.layer,
        }
      : { "--x": at.x, "--y": at.y, "--w": at.w, "--h": at.h, "--r": `${at.rotation}deg`, zIndex: at.layer }
  ) as unknown as CSSProperties;
  const elevationClass = elevation === "lift" ? styles.lift : elevation === "soft" ? styles.soft : "";
  const layouts = atMobile ? styles.twoLayouts : "";
  return (
    <div
      className={`${styles.object} ${elevationClass} ${layouts} ${className}`}
      style={style}
      inert={inert || settle === "pending"}
      data-settle={settle}
      data-edit={edit}
    >
      <div className={styles.shadow}>
        <div className={styles.rotor}>{children}</div>
      </div>
      {control && <div className={`${styles.rotor} ${styles.controlLayer}`}>{control}</div>}
    </div>
  );
}
