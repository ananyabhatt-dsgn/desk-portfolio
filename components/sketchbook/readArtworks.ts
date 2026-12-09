// Server only: it reads the files on disk.
import fs from "node:fs";
import path from "node:path";
import type { Artwork } from "./artworks";

// The project folder is usually where the server runs; the dev server is sometimes started
// from the folder above it (9 Dec), so look there too
const DIR =
  [process.cwd(), path.join(process.cwd(), "desk-portfolio-starter-pack")]
    .map((root) => path.join(root, "public", "sketchbook", "artworks"))
    .find((d) => fs.existsSync(d)) ?? path.join(process.cwd(), "public", "sketchbook", "artworks");
const IMAGE = /^image\.(webp|jpe?g|png|avif)$/i;

// Reads every artwork folder when the site is built (server only)
export function readArtworks(): Artwork[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("."))
    .map((d) => d.name)
    .sort()
    .flatMap((slug) => {
      const image = fs.readdirSync(path.join(DIR, slug)).find((f) => IMAGE.test(f));
      if (!image) return [];
      const about: Record<string, string> = {};
      const aboutFile = path.join(DIR, slug, "about.txt");
      if (fs.existsSync(aboutFile)) {
        for (const line of fs.readFileSync(aboutFile, "utf8").split(/\r?\n/)) {
          const m = line.match(/^\s*(title|year|medium|caption|alt)\s*:\s*(.*)$/i);
          if (m) about[m[1].toLowerCase()] = m[2].trim();
        }
      }
      return [
        {
          slug,
          src: `/sketchbook/artworks/${slug}/${image}`,
          title: about.title ?? "TBD",
          year: about.year ?? "TBD",
          medium: about.medium ?? "TBD",
          caption: about.caption ?? "TBD",
          alt: about.alt ?? "TBD",
        },
      ];
    });
}
