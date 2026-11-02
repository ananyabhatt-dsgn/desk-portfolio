"use client";

import { useEffect, useRef, useState } from "react";
import { Field, LABEL } from "./IdCard";
import styles from "./IdCardBack.module.css";

// Membership ID card, back side (master doc Components: Intro card): a quick summary,
// skills, tools, reach me. 208 × 131 card units, like the front. Content and design are
// TBD (Ananya designs the card); this placeholder only matches the front's form layout.
// The email sits in the accent chip; in the spread it copies on click and says "Copied!".

export const EMAIL = "ananyabhatt2000@gmail.com"; // settled 2 Nov

export default function IdCardBack({ interactive = false }: { interactive?: boolean }) {
  return (
    <div className={styles.card}>
      <svg viewBox="0 0 208 131" aria-hidden="true">
        <rect
          x={0}
          y={0}
          width={208}
          height={131}
          rx={2}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          style={{ fill: "var(--paper)", stroke: "var(--ink-fixed)" }}
        />
        <text x={11} y={18} fontSize={15} fontWeight={600} style={{ fontFamily: "var(--font-display)", fill: "var(--ink-fixed)" }}>
          Club name TBD
        </text>
        <text x={197} y={17} fontSize={9} textAnchor="end" style={LABEL}>
          Back
        </text>
        <line x1={11} x2={197} y1={23} y2={23} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: "var(--ink-fixed)" }} />

        <Field x={11} y={36} w={186} label="Skills" lines={["TBD"]} />
        <Field x={11} y={64} w={186} label="Tools" lines={["TBD"]} />
        <text x={11} y={93} fontSize={9} style={LABEL}>
          Reach me
        </text>
      </svg>
      {interactive ? (
        <EmailChip />
      ) : (
        <span className={styles.chip} aria-hidden="true">
          {EMAIL}
        </span>
      )}
    </div>
  );
}

// Copies text; copied is true for 2s afterwards, for the "Copied!" toast.
// Shared with the ID card ideas page.
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const done = await writeClipboard(text);
    if (!done) return;
    setCopied(false);
    requestAnimationFrame(() => setCopied(true)); // show again even if already showing
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return { copied, copy };
}

// Click to copy, then a "Copied!" toast beside it for 2s, read out politely
function EmailChip() {
  const { copied, copy } = useCopy(EMAIL);

  return (
    <span className={styles.chipSpot}>
      <button type="button" className={`${styles.chip} ${styles.live}`} aria-label={`Copy email: ${EMAIL}`} data-tooltip="Copy email" onClick={copy}>
        {EMAIL}
      </button>
      <span className={styles.toast} data-show={copied} aria-hidden="true">
        Copied!
      </span>
      <span className={styles.spoken} role="status" aria-live="polite">
        {copied ? "Copied!" : ""}
      </span>
    </span>
  );
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers: copy from a hidden text box
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}
