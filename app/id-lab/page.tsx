import type { Metadata } from "next";
import LanyardCard from "@/components/idlab/LanyardCard";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "ID card ideas" };

// A side page for comparing Ananya's three ID card ideas before one goes on the desk.
// Not linked from the site. Idea 1 for now; ideas 2 and 3 join as they are built.

export default function IdLab() {
  return (
    <main className={styles.page}>
      <header className={styles.caption}>
        <h1>ID card ideas</h1>
        <p>1 of 3: vertical badge on a lanyard. Click the card to flip it.</p>
      </header>
      <LanyardCard />
    </main>
  );
}
