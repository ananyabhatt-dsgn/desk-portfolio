"use client";

import { useId, useState } from "react";
import { Field, HAND, LABEL, RULE } from "@/components/desk/IdCard";
import { EMAIL, useCopy } from "@/components/desk/IdCardBack";
import styles from "./LanyardCard.module.css";

// ID card idea 1 of 3: a vertical membership card in a clear, metal-rimmed badge case,
// hanging from a woven lanyard. Labels from Ananya's sketch (2 Nov), look from her badge
// reference. The card is 216 × 342 card units (ID-1 turned portrait). Click flips it;
// the back (Skills, Software, Contact) is shared by all three ideas.
// Two looks: "blue" (blue ink and capital labels, as in the reference; breaks guardrails
// Do 3 and Don't 3, trial only) and "ink" (within the guardrails).

const DISPLAY = { fontFamily: "var(--font-display)", fill: "var(--ink-fixed)", fontWeight: 600 };

// Ways to reach Ananya, listed on the back. Email copies on click; a row with an href
// opens it in a new tab, any other row copies its handle. Handles and links are TBD.
const CONTACTS: { label: string; value: string; href?: string }[] = [
  { label: "Email", value: EMAIL },
  { label: "Instagram", value: "TBD" },
  { label: "LinkedIn", value: "TBD" },
];

export type Look = "blue" | "ink";

export default function LanyardCard({ look = "blue" }: { look?: Look }) {
  const [flipped, setFlipped] = useState(false);
  const [kick, setKick] = useState(0); // each flip gives the badge a little swing

  const flip = () => {
    setFlipped((f) => !f);
    setKick((k) => k + 1);
  };

  return (
    <div className={styles.rig}>
      {/* Two identical swing animations, alternated so every flip restarts the swing */}
      <div className={styles.swing} data-kick={kick === 0 ? "none" : kick % 2 ? "a" : "b"}>
        <div className={styles.strap} aria-hidden="true" />
        <BadgeClip />
        <div
          className={styles.flipper}
          data-flipped={flipped}
          role="button"
          tabIndex={0}
          aria-label={flipped ? "ID card, back. Flip to the front" : "ID card, front. Flip to the back"}
          onClick={flip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
        >
          <div className={`${styles.case} ${styles.front}`}>
            <span className={styles.slot} aria-hidden="true" />
            <div className={styles.card} data-look={look}>
              <Front caps={look === "blue"} />
            </div>
            <CaseDetails />
          </div>
          <div className={`${styles.case} ${styles.back}`}>
            <span className={styles.slot} aria-hidden="true" />
            <div className={styles.card} data-look={look}>
              <Back caps={look === "blue"} />
              <ContactRows caps={look === "blue"} />
            </div>
            <CaseDetails />
          </div>
        </div>
      </div>
    </div>
  );
}

// The clear plastic: side grips that hold the card in, and one flat glare band over it
// (a solid shape, since gradients are off limits)
function CaseDetails() {
  return (
    <>
      <span className={`${styles.grip} ${styles.gripLeft}`} aria-hidden="true" />
      <span className={`${styles.grip} ${styles.gripRight}`} aria-hidden="true" />
      <span className={styles.glareWindow} aria-hidden="true">
        <span className={styles.glare} />
      </span>
    </>
  );
}

// Metal badge clip: a strap loop, a hinge pin and the jaw that bites the case tab
function BadgeClip() {
  return (
    <svg className={styles.clip} viewBox="0 0 40 64" aria-hidden="true">
      <rect x={9} y={0} width={22} height={16} rx={3} className={styles.metalDark} />
      <rect x={13} y={3} width={14} height={8} rx={1.5} className={styles.hole} />
      <rect x={6} y={14} width={28} height={44} rx={4} className={styles.metal} />
      <rect x={10} y={20} width={20} height={6} rx={1.5} className={styles.metalDark} />
      <circle cx={20} cy={23} r={1.6} className={styles.metal} />
      <rect x={9} y={50} width={22} height={10} rx={2} className={styles.metalDark} />
    </svg>
  );
}

// Capital labels for the blue look; handwritten values keep their own case
const caser = (caps: boolean) => (s: string) => (caps ? s.toUpperCase() : s);

function Front({ caps }: { caps: boolean }) {
  const up = caser(caps);
  const photo = { x: 120, y: 120, width: 82, height: 112 };
  const clip = `lanyard-photo-${useId()}`;
  return (
    <svg viewBox="0 0 216 342" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <rect x={photo.x + 4} y={photo.y + 4} width={photo.width - 8} height={photo.height - 8} rx={3} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={216} height={342} rx={6} style={{ fill: "var(--paper)" }} />

      {/* Capitals run wider, so the blue look sets the club name a little smaller and tighter */}
      <text x={14} y={46} fontSize={caps ? 33 : 36} style={DISPLAY}>
        {up("No idea")}
      </text>
      <text x={14} y={caps ? 74 : 76} fontSize={caps ? 33 : 36} style={DISPLAY}>
        {up("creative club")}
      </text>
      <text x={15} y={95} fontSize={11} style={LABEL}>
        {up("Membership card")}
      </text>
      <line x1={14} x2={202} y1={104} y2={104} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: "var(--ink-fixed)" }} />

      {/* Photo in a rounded window, sitting a touch crooked like a slipped-in print */}
      <rect {...photo} rx={10} strokeWidth={1.2} vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: "var(--ink-fixed)" }} />
      <g clipPath={`url(#${clip})`}>
        <image
          href="/assets/headshot.jpg"
          x={photo.x}
          y={photo.y}
          width={photo.width}
          height={photo.height}
          preserveAspectRatio="xMidYMid slice"
          transform={`rotate(-2 ${photo.x + photo.width / 2} ${photo.y + photo.height / 2})`}
          style={{ filter: "saturate(0.7) sepia(0.12) contrast(0.95)" }}
        />
      </g>

      {/* Drawn after the photo so long handwriting runs over its edge, as on a real form */}
      <Field x={14} y={128} w={100} label={up("Name")} lines={["Ananya Bhatt"]} size={17} />
      <Field x={14} y={166} w={100} label={up("Nationality")} lines={["Indian"]} size={15} />
      <Field x={14} y={204} w={100} label={up("Expertise")} lines={["Interaction &", "Digital Product", "Design"]} size={13} />

      <Field x={14} y={298} w={88} label={up("TBD")} lines={["TBD"]} size={13} />

      <text x={120} y={274} fontSize={9} style={LABEL}>
        {up("Sign")}
      </text>
      <text x={130} y={308} fontSize={26} transform="rotate(-6 160 300)" style={HAND}>
        Ananya
      </text>
      <line x1={120} x2={202} y1={318} y2={318} strokeWidth={0.8} vectorEffect="non-scaling-stroke" style={RULE} />
    </svg>
  );
}

// Shared back, from the sketch: Skills, Software, Contact, each on ruled lines
function Back({ caps }: { caps: boolean }) {
  const up = caser(caps);
  return (
    <svg viewBox="0 0 216 342" aria-hidden="true">
      <rect x={0} y={0} width={216} height={342} rx={6} style={{ fill: "var(--paper)" }} />
      <text x={14} y={34} fontSize={caps ? 18 : 20} style={DISPLAY}>
        {up("No idea creative club")}
      </text>
      <line x1={14} x2={202} y1={44} y2={44} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: "var(--ink-fixed)" }} />

      <Ruled y={64} label={up("Skills")} lines={["TBD", "", ""]} />
      <Ruled y={142} label={up("Software")} lines={["TBD", "", ""]} />
      <text x={14} y={226} fontSize={9} style={LABEL}>
        {up("Contact")}
      </text>

      {/* WhatsApp QR code: a dashed placeholder until Ananya supplies the code */}
      <rect x={150} y={266} width={52} height={52} rx={3} strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: "var(--ink-fixed)", opacity: 0.6 }} />
      <text x={176} y={295} fontSize={9} textAnchor="middle" style={LABEL}>
        {up("QR TBD")}
      </text>
      <text x={176} y={330} fontSize={9} textAnchor="middle" style={LABEL}>
        {up("WhatsApp")}
      </text>
    </svg>
  );
}

// The contact rows are real buttons and links laid over the card, set as plain typed
// text on dotted rules. Clicks here never flip the card.
function ContactRows({ caps }: { caps: boolean }) {
  const up = caser(caps);
  return (
    <ul className={styles.contacts} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      {CONTACTS.map((c) => (
        <li key={c.label} className={styles.contactRow} data-wide={c.label === "Email"}>
          <span className={styles.contactLabel}>{up(c.label)}</span>
          {c.href ? (
            <a className={styles.contactValue} href={c.href} target="_blank" rel="noreferrer">
              {c.value}
            </a>
          ) : (
            <CopyValue label={c.label} value={c.value} />
          )}
        </li>
      ))}
    </ul>
  );
}

// Click to copy, then "Copied!" just above the text for 2s, read out politely
function CopyValue({ label, value }: { label: string; value: string }) {
  const { copied, copy } = useCopy(value);
  return (
    <span className={styles.copySpot}>
      <button type="button" className={styles.contactValue} aria-label={`Copy ${label.toLowerCase()}: ${value}`} onClick={copy}>
        {value}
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

function Ruled({ y, label, lines }: { y: number; label: string; lines: string[] }) {
  return (
    <g>
      <text x={14} y={y} fontSize={9} style={LABEL}>
        {label}
      </text>
      {lines.map((line, k) => {
        const base = y + 20 + k * 20;
        return (
          <g key={k}>
            <text x={15} y={base - 4} fontSize={14} style={HAND}>
              {line}
            </text>
            <line x1={14} x2={202} y1={base} y2={base} strokeWidth={0.8} strokeDasharray="1 2" vectorEffect="non-scaling-stroke" style={RULE} />
          </g>
        );
      })}
    </g>
  );
}
