"use client";

import type { CSSProperties, SVGProps } from "react";
import { href, img, type View } from "@/lib/img";
import { useRenders } from "@/lib/useRenders";
import { PHONE } from "@/lib/viewport";

const nightOf = (path: string) => path.replace(/(\.\w+)$/, "-night$1");

// A rendered picture by day and at night. Only the one for the light you are in is shown, kept
// in memory or fetched (globals.css .render-day, .render-night; lazy skips hidden pictures).
// phone: the phone desk's own picture of the same thing.
export function DayNight({
  path,
  px,
  view = "desk",
  phone,
  className = "",
  style,
  first = false,
  edit,
}: {
  path: string;
  px: number; // drawn width in the view's px
  view?: View;
  phone?: { path: string; px: number };
  className?: string;
  style?: CSSProperties;
  first?: boolean; // one of the first things seen: fetched ahead of the rest
  edit?: string;
}) {
  const one = (p: string, ph: string | undefined, cls: string) => {
    const image = (
      <img {...img(p, px, view)} alt="" aria-hidden="true" loading="lazy" decoding="async" fetchPriority={first ? "high" : undefined} className={`${cls} ${className}`} style={style} data-edit={edit} />
    );
    if (!phone || !ph) return image;
    const s = img(ph, phone.px, "deskPhone");
    return (
      <picture>
        <source media={PHONE} srcSet={s.srcSet ?? s.src} sizes={s.sizes} data-f={ph} />
        {image}
      </picture>
    );
  };
  return (
    <>
      {one(path, phone?.path, "render-day")}
      {one(nightOf(path), phone && nightOf(phone.path), "render-night")}
    </>
  );
}

// The same inside a drawing (SVG)
export function DayNightSvg({ path, className = "", ...box }: { path: string } & SVGProps<SVGImageElement>) {
  const { day, night } = useRenders();
  return (
    <>
      {day && <image className={`render-day ${className}`} href={href(path)} data-f={path} {...box} />}
      {night && <image className={`render-night ${className}`} href={href(nightOf(path))} data-f={nightOf(path)} {...box} />}
    </>
  );
}
