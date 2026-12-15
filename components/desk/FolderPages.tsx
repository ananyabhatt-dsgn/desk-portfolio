"use client";

import { EMAIL, useCopy } from "./email";
import { CONTACT_LINKS, RESUME } from "./folderContent";
import styles from "./FolderPages.module.css";

// The real pages in the Resume and Contact folders, shared by the open spread on the desk
// and the phone's folder view. Page styling is still open (master doc item 17), so they
// use the generic folder page: Khand headings, Supreme text, on the type scale
// (desktop 32 / 18 / 13, phone 40 / 24 / 17 / 13). phone picks the phone sizes.

// Resume: Ananya's resume typed out, top to bottom as in her PDF
export function ResumePage({ phone = false }: { phone?: boolean }) {
  const entries = (list: { where: string; what: string; when: string; points?: string[] }[]) =>
    list.map((e) => (
      <div key={e.where} className={styles.entry}>
        <p className={styles.where}>{e.where}</p>
        <p className={styles.small}>
          {e.what}, {e.when}
        </p>
        {e.points && (
          <ul className={styles.points}>
            {e.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </div>
    ));

  return (
    <div className={styles.resume} data-phone={phone}>
      <h1 className={styles.name}>{RESUME.name}</h1>
      <p className={styles.small}>
        {RESUME.role}, {RESUME.place}
      </p>

      <h2 className={styles.heading}>About</h2>
      <p className={styles.body}>{RESUME.about}</p>

      <h2 className={styles.heading}>Experience</h2>
      {entries(RESUME.experience)}

      <h2 className={styles.heading}>Projects</h2>
      {entries(RESUME.projects)}

      <h2 className={styles.heading}>Education</h2>
      {entries(RESUME.education)}

      <div className={styles.twoLists}>
        <div>
          <h2 className={styles.heading}>Skills</h2>
          <ul className={styles.list}>
            {RESUME.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={styles.heading}>Tools</h2>
          <ul className={styles.list}>
            {RESUME.tools.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// Contact: email (click to copy, "Copied!" for 2s), then LinkedIn and Instagram
// Education alone, for the Resume folder's left page under the contact details (15 Dec,
// Ananya: that page lost its ruled lines and simply states education; skills live on the ID card)
export function EducationList() {
  return (
    <div className={`${styles.resume} ${styles.education}`}>
      <h2 className={styles.heading}>Education</h2>
      {RESUME.education.map((e) => (
        <div key={e.where} className={styles.entry}>
          <p className={styles.where}>{e.where}</p>
          <p className={styles.small}>
            {e.what}, {e.when}
          </p>
        </div>
      ))}
    </div>
  );
}

// The one required credit (15 Dec): the MP3 player on the desk is a CC BY model, and its
// licence asks for a visible credit. Shown small at the end of the Resume, desk and phone.
export function Credits({ phone = false }: { phone?: boolean }) {
  return <p className={`${styles.small} ${styles.credit}`} data-phone={phone}>MP3 player model by Guy in a Poncho, CC BY</p>;
}

export function ContactLinks({ phone = false }: { phone?: boolean }) {
  const { copied, copy } = useCopy(EMAIL);
  return (
    <dl className={styles.links} data-phone={phone}>
      <div>
        <dt>Email</dt>
        <dd className={styles.copySpot}>
          <button type="button" className={styles.link} aria-label={`Copy email: ${EMAIL}`} data-tooltip="Copy email" onClick={copy}>
            {EMAIL}
          </button>
          <span className={styles.toast} data-show={copied} aria-hidden="true">
            Copied!
          </span>
          <span className={styles.spoken} role="status" aria-live="polite">
            {copied ? "Copied!" : ""}
          </span>
        </dd>
      </div>
      {CONTACT_LINKS.map((c) => (
        <div key={c.label}>
          <dt>{c.label}</dt>
          <dd>
            <a className={styles.link} href={c.href} target="_blank" rel="noreferrer" aria-label={`${c.label}: ${c.value} (opens in a new tab)`}>
              {c.value}
            </a>
          </dd>
        </div>
      ))}
    </dl>
  );
}
