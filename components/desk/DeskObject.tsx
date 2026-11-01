import type { CSSProperties, ReactNode } from "react";
import type { Placement } from "@/lib/desk-layout";
import styles from "./DeskScene.module.css";

// Places one object on the desk at its layout-data position, rotation and layer.
export default function DeskObject({
  at,
  children,
  className = "",
}: {
  at: Placement;
  children: ReactNode;
  className?: string;
}) {
  const style = {
    "--x": at.x,
    "--y": at.y,
    "--w": at.w,
    "--h": at.h,
    "--r": `${at.rotation}deg`,
    zIndex: at.layer,
  } as CSSProperties;
  return (
    <div className={`${styles.object} ${className}`} style={style}>
      {children}
    </div>
  );
}
