"use client";

import { useEffect, useState } from "react";
import { isPhone } from "@/lib/viewport";
import styles from "./PhoneNote.module.css";

// The phone note (16 Dec, Ananya): the desk and board are made for a big screen, so on a
// phone's first visit a small ink label says so, once. It fades in after the desk settles,
// goes after 6 seconds or with its ×, and never comes back (remembered). Never on desktop.
const SEEN = "phone-note-seen";

export default function PhoneNote() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!isPhone()) return;
    try {
      if (localStorage.getItem(SEEN)) return;
    } catch {
      return;
    }
    // remembered only once it is really shown (a cancelled timer leaves it for next time)
    const a = window.setTimeout(() => {
      setShow(true);
      try {
        localStorage.setItem(SEEN, "1");
      } catch {}
    }, 1400);
    const b = window.setTimeout(() => setShow(false), 1400 + 6000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);
  return (
    <div className={styles.note} data-show={show} role="status" aria-hidden={!show}>
      <span>This desk is best explored on a laptop or desktop.</span>
      <button type="button" className={styles.close} aria-label="Close note" tabIndex={show ? 0 : -1} onClick={() => setShow(false)}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
        </svg>
      </button>
    </div>
  );
}
