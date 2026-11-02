import type { Metadata } from "next";
import Link from "next/link";
import LanyardCard from "@/components/idlab/LanyardCard";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "ID card ideas" };

// A side page for comparing Ananya's three ID card ideas before one goes on the desk.
// Not linked from the site. Idea 1 for now; ideas 2 and 3 join as they are built.
// ?look=ink shows idea 1 within the guardrails; the default is the blue trial look.

export default async function IdLab({ searchParams }: { searchParams: Promise<{ look?: string }> }) {
  const look = (await searchParams).look === "ink" ? "ink" : "blue";
  return (
    <main className={styles.page}>
      <header className={styles.caption}>
        <h1>ID card ideas</h1>
        <p>1 of 3: vertical badge on a lanyard. Click the card to flip it.</p>
        <nav className={styles.looks} aria-label="Card look">
          <Link href="/id-lab" aria-current={look === "blue" ? "page" : undefined}>
            Blue and caps
          </Link>
          <Link href="/id-lab?look=ink" aria-current={look === "ink" ? "page" : undefined}>
            Original ink
          </Link>
        </nav>
      </header>
      <LanyardCard look={look} />
    </main>
  );
}
