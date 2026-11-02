"use client";

import { useId, useState } from "react";
import { HAND } from "@/components/desk/IdCard";
import ContactRows from "./Contacts";
import styles from "./DossierCard.module.css";

// ID card idea 2 of 3: a horizontal "dossier" card, lying loose. Layout follows Ananya's
// dossier reference (2 Nov): a pale frame round a panel, the passport photo over an
// orange band on the left, a dashed divider, a bold title, "label: value" lines set
// tight with no rules, a full-body cut-out standing on the right and one line along the
// bottom. Labels and content come from her sketch: the club name, Name, Nationality,
// Expertise, Signature and the card number. Orange is a trial colour, outside the
// guardrails palette. 342 × 216 card units (ID-1). Click flips it to the shared back.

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

// The pale frame and the panel inside it, as on the reference card
function Panel() {
  return (
    <>
      <rect x={0} y={0} width={342} height={216} rx={10} style={{ fill: "var(--paper-bright)" }} />
      <rect x={7} y={7} width={328} height={202} rx={6} style={{ fill: "var(--paper)" }} />
    </>
  );
}

// "label: value", bold label; extra lines wrap under it, set tight
function Line({ y, label, value, more = [] }: { y: number; label: string; value: string; more?: string[] }) {
  return (
    <g>
      <text x={136} y={y} fontSize={10.5} style={TYPED}>
        <tspan style={BOLD}>{label}:</tspan> {value}
      </text>
      {more.map((line, k) => (
        <text key={k} x={136} y={y + (k + 1) * 12} fontSize={10.5} style={TYPED}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Front() {
  const photo = { x: 26, y: 18, width: 88, height: 112 };
  const band = { x: photo.x, y: photo.y + photo.height + 4, width: photo.width, height: 20 };
  const clip = `dossier-photo-${useId()}`;
  return (
    <svg viewBox="0 0 342 216" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <rect {...photo} />
        </clipPath>
      </defs>
      <Panel />

      {/* Passport photo, with a tiny "photo" label running up its left edge */}
      <image
        href="/assets/headshot.jpg"
        {...photo}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clip})`}
        style={{ filter: "saturate(0.7) sepia(0.12) contrast(0.95)" }}
      />
      <text x={0} y={0} fontSize={9} transform={`translate(22 ${photo.y + 34}) rotate(-90)`} style={{ ...TYPED, opacity: 0.6 }}>
        photo
      </text>

      {/* The orange band under the photo, where the reference carries its wordmark */}
      <rect {...band} style={{ fill: "var(--idcard-orange)" }} />
      <text
        x={band.x + band.width / 2}
        y={band.y + 15}
        fontSize={15}
        textAnchor="middle"
        style={{ fontFamily: "var(--font-display)", fontWeight: 700, fill: INK }}
      >
        member
      </text>

      {/* Signature where the reference has its barcode */}
      <text x={26} y={172} fontSize={9} style={BOLD}>
        signature:
      </text>
      <text x={32} y={197} fontSize={22} transform="rotate(-5 66 190)" style={HAND}>
        Ananya
      </text>

      <line x1={124} x2={124} y1={20} y2={198} strokeWidth={1.6} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" style={{ stroke: INK }} />

      <text x={135} y={40} fontSize={19} style={BOLD}>
        no idea
      </text>
      <text x={135} y={59} fontSize={19} style={BOLD}>
        creative club
      </text>

      <Line y={90} label="name" value="Ananya Bhatt" />
      <Line y={108} label="nationality" value="Indian" />
      <Line y={132} label="expertise" value="interaction &" more={["digital product", "design"]} />

      {/* Full-body cut-out standing on the right, as on the reference */}
      <image href="/assets/body-cutout.png" x={250} y={28} width={80} height={156} preserveAspectRatio="xMidYMax meet" />

      {/* The bottom line, where the reference puts its contact: the card number */}
      <line x1={136} x2={326} y1={188} y2={188} strokeWidth={0.8} vectorEffect="non-scaling-stroke" style={RULE} />
      <text x={136} y={202} fontSize={11} style={TYPED}>
        <tspan style={BOLD}>no.</tspan> <tspan style={{ wordSpacing: 5 }}>{CARD_NUMBER}</tspan>
      </text>
    </svg>
  );
}

// Shared back, from the horizontal sketch: each section's label sits top right, its
// lines run across the card. An orange strip down the left edge echoes the front's band.
function Back() {
  return (
    <svg viewBox="0 0 342 216" aria-hidden="true">
      <Panel />
      <rect x={7} y={7} width={6} height={202} style={{ fill: "var(--idcard-orange)" }} />
      <Section y={30} label="skills" lines={["TBD", ""]} />
      <Section y={94} label="software" lines={["TBD"]} />
      <text x={326} y={142} fontSize={10} textAnchor="end" style={BOLD}>
        contact
      </text>
    </svg>
  );
}

function Section({ y, label, lines }: { y: number; label: string; lines: string[] }) {
  return (
    <g>
      <text x={326} y={y} fontSize={10} textAnchor="end" style={BOLD}>
        {label}
      </text>
      {lines.map((line, k) => {
        const base = y + 18 + k * 20;
        return (
          <g key={k}>
            <text x={23} y={base - 4} fontSize={11} style={TYPED}>
              {line}
            </text>
            <line x1={22} x2={326} y1={base} y2={base} strokeWidth={0.8} strokeDasharray="1 2" vectorEffect="non-scaling-stroke" style={RULE} />
          </g>
        );
      })}
    </g>
  );
}
