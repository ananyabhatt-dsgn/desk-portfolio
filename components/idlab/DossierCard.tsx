"use client";

import { useId, useState } from "react";
import { HAND } from "@/components/desk/IdCard";
import ContactRows from "./Contacts";
import styles from "./DossierCard.module.css";

// ID card idea 2 of 3: a horizontal "dossier" card, lying loose. Layout from Ananya's
// sketch (2 Nov): passport photo and signature on the left, a dashed divider, then the
// club name, Name, Nationality, Expertise and a card number. From her dossier reference:
// a second, full-body cut-out of her standing on the right, bold lowercase labels with
// typed values. 342 × 216 card units (ID-1). Click flips it to the shared back.

const INK = "var(--ink-fixed)";
const TYPED = { fontFamily: "var(--font-body)", fill: INK };
const BOLD = { ...TYPED, fontWeight: 700 };
const RULE = { stroke: INK, opacity: 0.35 };

// The card number from the sketch, set in groups of four
const CARD_NUMBER = "8709 3945 6778";

export default function DossierCard() {
  const [flipped, setFlipped] = useState(false);
  const flip = () => setFlipped((f) => !f);

  return (
    <div className={styles.table}>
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
        <div className={`${styles.card} ${styles.front}`}>
          <Front />
        </div>
        <div className={`${styles.card} ${styles.back}`}>
          <Back />
          <ContactRows format={(s) => s.toLowerCase()} className={styles.contactsAt} />
        </div>
      </div>
    </div>
  );
}

// "label: value" on a rule, as on the dossier; extra lines wrap under the value
function Line({ y, label, value, more = [] }: { y: number; label: string; value: string; more?: string[] }) {
  const last = y + 5 + more.length * 13;
  return (
    <g>
      <text x={134} y={y} fontSize={10} style={TYPED}>
        <tspan style={BOLD}>{label}:</tspan> {value}
      </text>
      {more.map((line, k) => (
        <text key={k} x={134} y={y + (k + 1) * 13} fontSize={10} style={TYPED}>
          {line}
        </text>
      ))}
      <line x1={134} x2={252} y1={last} y2={last} strokeWidth={0.8} vectorEffect="non-scaling-stroke" style={RULE} />
    </g>
  );
}

function Front() {
  const photo = { x: 26, y: 18, width: 86, height: 108 };
  const clip = `dossier-photo-${useId()}`;
  return (
    <svg viewBox="0 0 342 216" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <rect {...photo} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={342} height={216} rx={10} style={{ fill: "var(--paper)" }} />

      {/* Passport photo, with a tiny "photo" label running up its left edge */}
      <image
        href="/assets/headshot.jpg"
        {...photo}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clip})`}
        style={{ filter: "saturate(0.7) sepia(0.12) contrast(0.95)" }}
      />
      <text x={0} y={0} fontSize={9} transform={`translate(21 ${photo.y + photo.height}) rotate(-90)`} style={{ ...TYPED, opacity: 0.6 }}>
        photo
      </text>

      <text x={26} y={148} fontSize={9} style={BOLD}>
        signature:
      </text>
      <text x={34} y={180} fontSize={24} transform="rotate(-5 66 172)" style={HAND}>
        Ananya
      </text>
      <line x1={26} x2={112} y1={190} y2={190} strokeWidth={0.8} vectorEffect="non-scaling-stroke" style={RULE} />

      <line x1={122} x2={122} y1={18} y2={198} strokeWidth={1.2} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" style={{ stroke: INK }} />

      <text x={133} y={40} fontSize={23} style={{ fontFamily: "var(--font-display)", fontWeight: 600, fill: INK }}>
        no idea creative club
      </text>

      <Line y={70} label="name" value="Ananya Bhatt" />
      <Line y={96} label="nationality" value="Indian" />
      <Line y={122} label="expertise" value="interaction &" more={["digital product design"]} />

      <text x={134} y={198} fontSize={12} style={{ ...TYPED, wordSpacing: 6 }}>
        {CARD_NUMBER}
      </text>

      {/* Full-body cut-out, standing on the bottom edge like a sticker on the card */}
      <image href="/assets/body-cutout.png" x={254} y={50} width={80} height={158} preserveAspectRatio="xMidYMax meet" />
    </svg>
  );
}

// Shared back, from the horizontal sketch: each section's label sits top right,
// its lines run across the card
function Back() {
  return (
    <svg viewBox="0 0 342 216" aria-hidden="true">
      <rect x={0} y={0} width={342} height={216} rx={10} style={{ fill: "var(--paper)" }} />
      <Section y={28} label="skills" lines={["TBD", ""]} />
      <Section y={94} label="software" lines={["TBD"]} />
      <text x={328} y={142} fontSize={10} textAnchor="end" style={BOLD}>
        contact
      </text>
    </svg>
  );
}

function Section({ y, label, lines }: { y: number; label: string; lines: string[] }) {
  return (
    <g>
      <text x={328} y={y} fontSize={10} textAnchor="end" style={BOLD}>
        {label}
      </text>
      {lines.map((line, k) => {
        const base = y + 18 + k * 20;
        return (
          <g key={k}>
            <text x={15} y={base - 4} fontSize={11} style={TYPED}>
              {line}
            </text>
            <line x1={14} x2={328} y1={base} y2={base} strokeWidth={0.8} strokeDasharray="1 2" vectorEffect="non-scaling-stroke" style={RULE} />
          </g>
        );
      })}
    </g>
  );
}
