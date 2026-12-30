"use client";

import { useEffect, useState } from "react";
import { NOT_OPENED } from "@/lib/onDemand";
import styles from "./PhoneNote.module.css";

// A small ink label for when something clicked could not be fetched (30 Dec): the connection
// dropped or took too long. Goes after 4 seconds; clicking the thing again tries again.
export default function OpenNote() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const on = () => {
      setShow(true);
      clearTimeout(t);
      t = setTimeout(() => setShow(false), 4000);
    };
    window.addEventListener(NOT_OPENED, on);
    return () => {
      clearTimeout(t);
      window.removeEventListener(NOT_OPENED, on);
    };
  }, []);
  return (
    <div className={`${styles.note} ${styles.everywhere}`} data-show={show} role="status">
      {show && <span>That didn&rsquo;t open. Check your connection and try again.</span>}
    </div>
  );
}
