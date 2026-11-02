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

// The one placeholder case study, used for every item until the real ones are written
// (item 15 step 3: intro, then the full read). Each block is a section heading with its
// paragraphs, or a wide image.
export type CaseStudyBlock = { heading: string; paragraphs: string[] } | { image: string };

export const CASE_STUDY_LEDE =
  "Placeholder lede, TBD. One or two sentences that say what this project is and why it matters.";

export const CASE_STUDY: CaseStudyBlock[] = [
  { image: "Cover image TBD" },
  {
    heading: "Overview",
    paragraphs: [
      "Placeholder text, TBD. The opening paragraph of the case study sits here, set in the body face at reading size. The column stays near 70 characters so long reads stay comfortable.",
      "A second paragraph continues the story: the brief, the constraints and the role played.",
    ],
  },
  {
    heading: "Problem",
    paragraphs: ["Placeholder text, TBD, describing the problem space, the people affected and what was at stake."],
  },
  { heading: "My role", paragraphs: ["Placeholder text, TBD: what I did, who I worked with and for how long."] },
  { image: "Wide image TBD" },
  {
    heading: "Process",
    paragraphs: [
      "Placeholder text, TBD, for research and iteration: what was tried, what was learned and what changed along the way.",
      "Images break out wider than the text column, so sketches and screens get room to breathe.",
    ],
  },
  { heading: "Outcome", paragraphs: ["Placeholder text, TBD, for results, in a line or two."] },
];
