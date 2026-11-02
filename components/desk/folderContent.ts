// What each open folder holds (master doc Components, Folder views). Interior pages are
// an open item, so everything here is placeholder copy marked TBD; only the structure
// and the Side ventures hobby names come from the docs.
//
// highlight: the index highlighter stroke for that folder (Open decisions item 14).

export type FolderContent =
  | { kind: "index"; highlight: string; items: string[]; pageLabel: string }
  | { kind: "resume"; highlight: string }
  | { kind: "contact"; highlight: string }
  | { kind: "hobbies"; highlight: string; items: string[] };

const ORDINALS = ["one", "two", "three"];

export const FOLDER_CONTENT: Record<string, FolderContent> = {
  Projects: {
    kind: "index",
    highlight: "var(--index-highlight-pink)",
    items: ORDINALS.map((n) => `Case study ${n}, title TBD`),
    pageLabel: "Case study",
  },
  Resume: { kind: "resume", highlight: "var(--index-highlight-yellow)" },
  Contact: { kind: "contact", highlight: "var(--index-highlight-green)" },
  "Half baked": {
    kind: "index",
    highlight: "var(--index-highlight-yellow)",
    items: ORDINALS.map((n) => `Rough idea ${n}, title TBD`),
    pageLabel: "Rough idea",
  },
  "Side ventures": {
    kind: "hobbies",
    highlight: "var(--index-highlight-pink)",
    items: ["Skateboarding", "Drawing", "Refurbishing stuff", "Misc"],
  },
};
