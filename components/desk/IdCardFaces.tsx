"use client";

import { useId, type CSSProperties, type SVGProps } from "react";
import { EMAIL, useCopy } from "./email";
import styles from "./IdCardFaces.module.css";

// The membership ID card's two faces (settled 8 Nov, Ananya's design: idea 1 of her three
// sketches). A portrait card, 216 × 342 card units (ID-1 turned upright), printed and
// written in the ID card blue with capital labels (the card's own exception to the
// palette and the no-uppercase rule). Front: club name, Name, Nationality, Expertise, Open to
// (15 Dec), photo and signature. Back: Skills and Software (from her resume, 15 Nov)
// and Contact.
// Both are drawn to fill their box; pass x, y, width, height to place one inside another
// SVG. The contact rows are HTML laid over the back (ContactRows), in card units --cu.

const INK = "var(--ink-fixed)";
const LABEL = { fontFamily: "var(--font-body)", fill: INK, opacity: 0.75 };
const HAND = { fontFamily: "var(--font-hand)", fill: INK };
const DISPLAY = { fontFamily: "var(--font-display)", fill: INK, fontWeight: 600 };
const RULE = { stroke: INK, opacity: 0.45 };
const BLUE = { "--ink-fixed": "var(--idcard-blue)" } as CSSProperties;

type Box = Pick<SVGProps<SVGSVGElement>, "x" | "y" | "width" | "height" | "className">;

// A label, handwritten lines under it, and a dotted fill-in rule
function Field({ x, y, w, label, lines, size = 12 }: { x: number; y: number; w: number; label: string; lines: string[]; size?: number }) {
  const last = y + 3 + lines.length * (size + 1);
  return (
    <g>
      <text x={x} y={y} fontSize={9} style={LABEL}>
        {label}
      </text>
      {lines.map((line, k) => (
        <text key={k} x={x + 1} y={y + 1 + (k + 1) * (size + 1)} fontSize={size} style={HAND}>
          {line}
        </text>
      ))}
      <line x1={x} x2={x + w} y1={last} y2={last} strokeWidth={0.8} strokeDasharray="1 2" vectorEffect="non-scaling-stroke" style={RULE} />
    </g>
  );
}

export function IdCardFront(box: Box) {
  const photo = { x: 120, y: 120, width: 82, height: 112 };
  const clip = `idcard-photo-${useId()}`; // the card can show twice (desk and big view)
  return (
    <svg viewBox="0 0 216 342" aria-hidden="true" style={BLUE} {...box}>
      <defs>
        <clipPath id={clip}>
          <rect x={photo.x + 4} y={photo.y + 4} width={photo.width - 8} height={photo.height - 8} rx={3} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={216} height={342} rx={6} style={{ fill: "var(--paper)" }} />

      <text x={14} y={46} fontSize={33} style={DISPLAY}>
        NO IDEA
      </text>
      <text x={14} y={74} fontSize={33} style={DISPLAY}>
        CREATIVE CLUB
      </text>
      <text x={15} y={95} fontSize={11} style={LABEL}>
        MEMBERSHIP CARD
      </text>
      <line x1={14} x2={202} y1={104} y2={104} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: INK }} />

      {/* Photo in a rounded window, sitting a touch crooked like a slipped-in print */}
      <rect {...photo} rx={10} strokeWidth={1.2} vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: INK }} />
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
      <Field x={14} y={128} w={100} label="NAME" lines={["Ananya Bhatt"]} size={17} />
      <Field x={14} y={166} w={100} label="NATIONALITY" lines={["Indian"]} size={15} />
      <Field x={14} y={204} w={100} label="EXPERTISE" lines={["Interaction &", "Digital Product", "Design"]} size={13} />

      <Field x={14} y={268} w={98} label="OPEN TO" lines={["Digital product/", "interaction", "design roles"]} size={13} />

      <text x={120} y={274} fontSize={9} style={LABEL}>
        SIGN
      </text>
      <text x={130} y={308} fontSize={26} transform="rotate(-6 160 300)" style={HAND}>
        Ananya
      </text>
      <line x1={120} x2={202} y1={318} y2={318} strokeWidth={0.8} vectorEffect="non-scaling-stroke" style={RULE} />
    </svg>
  );
}

// From the sketch: Skills, Software, Contact, each on ruled lines
export function IdCardBack(box: Box) {
  return (
    <svg viewBox="0 0 216 342" aria-hidden="true" style={BLUE} {...box}>
      <rect x={0} y={0} width={216} height={342} rx={6} style={{ fill: "var(--paper)" }} />
      <text x={14} y={34} fontSize={18} style={DISPLAY}>
        NO IDEA CREATIVE CLUB
      </text>
      <line x1={14} x2={202} y1={44} y2={44} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: INK }} />

      {/* From her resume (15 Nov); smaller handwriting on closer rules, so all eight skills fit */}
      <Ruled
        y={64}
        label="SKILLS"
        lines={["UX Research, Wireframing,", "Data Interpretation,", "Heuristic Evaluation, UX/UI,", "Usability Testing, Game design,", "Branding & Identity"]}
        size={12}
        gap={16}
      />
      <Ruled y={164} label="SOFTWARE" lines={["Framer, FigJam, Figma,", "Claude Design, Unity, Canva"]} size={12} gap={16} />
      <text x={14} y={226} fontSize={9} style={LABEL}>
        CONTACT
      </text>
    </svg>
  );
}

function Ruled({ y, label, lines, size = 14, gap = 20 }: { y: number; label: string; lines: string[]; size?: number; gap?: number }) {
  return (
    <g>
      <text x={14} y={y} fontSize={9} style={LABEL}>
        {label}
      </text>
      {lines.map((line, k) => {
        const base = y + gap + k * gap;
        return (
          <g key={k}>
            <text x={15} y={base - 4} fontSize={size} style={HAND}>
              {line}
            </text>
            <line x1={14} x2={202} y1={base} y2={base} strokeWidth={0.8} strokeDasharray="1 2" vectorEffect="non-scaling-stroke" style={RULE} />
          </g>
        );
      })}
    </g>
  );
}

// Ways to reach Ananya, listed on the back (2 Nov). Email copies on click; a row with an
// href opens it in a new tab, any other row copies its value.
const CONTACTS: { label: string; value: string; href?: string }[] = [
  { label: "Email", value: EMAIL },
  { label: "Instagram", value: "@ananyabhatt90", href: "https://www.instagram.com/ananyabhatt90/" },
  { label: "LinkedIn", value: "ananya-bhatt-dsgn", href: "https://www.linkedin.com/in/ananya-bhatt-dsgn/" },
];

// The contact rows: real buttons and links laid over the back under "Contact", set as
// plain typed text on dotted rules. Clicks here never flip the card. still: plain text
// only, for the back peeking out on the desk.
export function ContactRows({ still = false }: { still?: boolean }) {
  return (
    <ul
      className={styles.contacts}
      style={BLUE}
      onClick={(e) => e.stopPropagation()}
      // Enter and Space act on the row, not the card; Esc still reaches the big view
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && e.stopPropagation()}
      aria-hidden={still || undefined}
    >
      {CONTACTS.map((c) => (
        <li key={c.label} className={styles.contactRow}>
          <span className={styles.contactLabel}>{c.label.toUpperCase()}</span>
          {still ? (
            <span className={styles.contactValue}>{c.value}</span>
          ) : c.href ? (
            <a className={styles.contactValue} href={c.href} target="_blank" rel="noreferrer" aria-label={`${c.label}: ${c.value} (opens in a new tab)`}>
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
