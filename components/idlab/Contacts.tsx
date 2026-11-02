"use client";

import { EMAIL, useCopy } from "@/components/desk/IdCardBack";
import styles from "./Contacts.module.css";

// The Contact section shared by every ID card idea's back.

// Ways to reach Ananya, listed on the back (2 Nov). Email copies on click; a row with an
// href opens it in a new tab, any other row copies its value.
const CONTACTS: { label: string; value: string; href?: string }[] = [
  { label: "Email", value: EMAIL },
  { label: "Instagram", value: "@ananyabhatt90", href: "https://www.instagram.com/ananyabhatt90/" },
  { label: "LinkedIn", value: "ananya-bhatt-dsgn", href: "https://www.linkedin.com/in/ananya-bhatt-dsgn/" },
];

// Capital labels for the blue look; handwritten values keep their own case
export const caser = (caps: boolean) => (s: string) => (caps ? s.toUpperCase() : s);

// The contact rows are real buttons and links laid over the card, set as plain typed
// text on dotted rules. Clicks here never flip the card.
// format sets the label case to match each card; className places the list on the card.
export default function ContactRows({ format = (s) => s, className = "" }: { format?: (s: string) => string; className?: string }) {
  return (
    <ul className={`${styles.contacts} ${className}`} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      {CONTACTS.map((c) => (
        <li key={c.label} className={styles.contactRow}>
          <span className={styles.contactLabel}>{format(c.label)}</span>
          {c.href ? (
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
