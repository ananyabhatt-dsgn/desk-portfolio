import type { Metadata } from "next";
import Link from "next/link";
import LanyardCard from "@/components/idlab/LanyardCard";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "ID card ideas" };

// A side page for comparing Ananya's three ID card ideas before one goes on the desk.
// Not linked from the site. ?idea=1 picks the idea; idea 2 was dropped (2 Nov) and
// idea 3 joins when it is built.
// Idea 1 has two looks: the blue trial (default) and ?look=ink, within the guardrails.

const IDEAS = {
  "1": "vertical badge on a lanyard",
} as const;
type Idea = keyof typeof IDEAS;

export default async function IdLab({ searchParams }: { searchParams: Promise<{ idea?: string; look?: string }> }) {
  const params = await searchParams;
  const idea: Idea = "1";
  const look = params.look === "ink" ? "ink" : "blue";
  return (
    <main className={styles.page}>
      <header className={styles.caption}>
        <h1>ID card ideas</h1>
        <nav className={styles.looks} aria-label="Idea">
          {(Object.keys(IDEAS) as Idea[]).map((n) => (
            <Link key={n} href={`/id-lab?idea=${n}`} aria-current={idea === n ? "page" : undefined}>
              Idea {n}
            </Link>
          ))}
        </nav>
        <p>
          {idea} of 3: {IDEAS[idea]}. Click the card to flip it.
        </p>
        {idea === "1" && (
          <nav className={styles.looks} aria-label="Card look">
            <Link href="/id-lab?idea=1" aria-current={look === "blue" ? "page" : undefined}>
              Blue and caps
            </Link>
            <Link href="/id-lab?idea=1&look=ink" aria-current={look === "ink" ? "page" : undefined}>
              Original ink
            </Link>
          </nav>
        )}
      </header>
      <LanyardCard look={look} />
    </main>
  );
}
