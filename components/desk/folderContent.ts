// What each open folder holds (master doc Components, Folder views). Interior pages are
// an open item, so most of it is placeholder copy marked TBD; the structure comes from the
// docs, the resume and contact links from Ananya.
//
// highlight: the index highlighter stroke for that folder (Open decisions item 14).

import CONTENT from "@/lib/content.generated.json";

// The pages themselves live in content/ (one folder each, 8 Dec), made into
// lib/content.generated.json by scripts/build-content.mjs.
export type ContentImage = { src: string; w: number; h: number; zoom?: string };
export type CaseStudyBlock =
  | { kind: "heading" | "p" | "quote" | "turn" | "part"; text: string }
  | { kind: "image" | "phones"; caption: string; alt?: string; images: ContentImage[]; stack?: boolean; narrow?: boolean }
  | { kind: "stats"; stats: { value: string; label: string }[] } // big numbers side by side (29 Dec)
  | { kind: "prototype" } // a button to the clickable prototype (29 Dec rewrite)
  | { kind: "compare"; before: number; after: number } // steps before and with the design, as two rows of dots
  | { kind: "steps"; steps: { name: string; when: string; key: boolean }[] } // numbered moments, as live text
  | { kind: "todo"; text: string }; // a picture still to come, shown as a dashed box until it arrives
export type CaseStudy = {
  slug: string;
  title: string;
  lede?: string;
  accent?: string; // the project's own colour, from its deck (8 Dec)
  meta?: string;
  cover?: ContentImage[];
  problem?: string;
  role?: string;
  outcome?: string;
  deck?: { src: string; size: string }; // the full original deck as a PDF (9 Dec)
  hero?: string; // the opening heading under the title (29 Dec rewrite)
  prototype?: string; // the clickable prototype's link (29 Dec rewrite)
  tag?: string; // a short phrase under the title in the index: what kind of project it is (15 Dec)
  blocks: CaseStudyBlock[];
};

export type FolderContent =
  | { kind: "index"; highlight: string; items: string[]; tags: string[]; pages: CaseStudy[]; pageLabel: string; note?: string }
  | { kind: "resume"; highlight: string }; // also holds the contact details (1 Dec)

const PAGES = CONTENT as { projects: CaseStudy[]; halfBaked: CaseStudy[] };
const index = (pages: CaseStudy[], highlight: string, pageLabel: string, note?: string): FolderContent => ({
  kind: "index",
  highlight,
  pages,
  items: pages.map((p) => p.title),
  tags: pages.map((p) => p.tag ?? ""),
  pageLabel,
  note,
});

export const FOLDER_CONTENT: Record<string, FolderContent> = {
  Projects: index(PAGES.projects, "var(--index-highlight-pink)", "Case study"),
  Resume: { kind: "resume", highlight: "var(--index-highlight-yellow)" },
  // Renamed from Half baked (9 Dec, Ananya): side ideas outside her main field, made for fun
  Explorations: index(PAGES.halfBaked, "var(--index-highlight-yellow)", "Exploration", "Ideas outside my main field, made for fun."),
};

// Ananya's resume (her PDF, 8 Nov), typed out for the Resume folder's page. Her phone
// number is left out: no phone number on a public site (master doc decision log).
type ResumeEntry = { where: string; what: string; when: string; points?: string[] };

export const RESUME = {
  name: "Ananya Bhatt",
  role: "M.Des, Interaction Design",
  place: "Delhi, India",
  about:
    "I've always been drawn to creating and finding better ways to do things. For me, design isn't just about aesthetics but also about how it feels to use and whether it truly helps people. I believe good design should be simple and empathetic with thoughtful details that quietly make life easier.",
  experience: [
    {
      where: "Divine Lab, IIT Delhi",
      what: "UX Research & Design Intern",
      when: "Dec 2025 to Feb 2026",
      points: [
        "Drafted faculty interviews on mid-career learners, uncovering drop-off signals, support needs and assessment gaps to shape IIT Delhi's AI-led UX and CX executive programme",
        "Structured content for 12 modules, adapting AI and UX concepts for professionals from varied backgrounds",
        "Audited IIT Delhi's brand and defined visual direction for course materials, testing 3 directions through moodboards and AI-built prototypes in Figma Make",
        "Evaluated AI tools for UX and CX workflows and produced instructional videos demonstrating AI-generated design artefacts",
      ],
    },
  ] satisfies ResumeEntry[],
  projects: [
    // ims and SIP pause added 29 Dec (draft wording from the case study chats, for Ananya to check)
    {
      where: "ims, insurance made simple",
      what: "Product design, solo, 1 week",
      when: "2026",
      points: [
        "Designed a mobile guide that explains a family's health policy at four moments, using AI to explore and build 37 screens",
        "Cut a coverage question from 7 steps to 3 taps in my own checks",
      ],
    },
    {
      where: "SIP pause (Groww concept)",
      what: "UX research, team of 4",
      when: "2026",
      points: [
        "Researched why young investors stop SIPs at the first market fall, which shaped what each screen shows",
        "Tested with 6 people as a team, leading to seven design changes",
      ],
    },
    {
      where: "Mool Pachaan: Cultural Identity System for Uttarakhand",
      what: "UX research, self-initiated project",
      when: "2026",
      points: [
        "Conducted mixed-method research: a survey of 93 respondents, interviews and a review of 4 academic studies on sense of place and culturally adaptive design",
        "Benchmarked Uttarakhand's visual identity against other Indian states, reframing the problem from cultural absence to a lack of representation",
        "Synthesized findings into a design system covering principles, logo system, contextual color palettes, Devanagari/Latin type pairings, iconography and a pattern library",
        "Wrote usage and governance guidelines with sensitivity classification for ceremonial vs shareable motifs, and iterated logo concepts through multiple rounds of sketching and abstraction",
      ],
    },
  ] satisfies ResumeEntry[],
  education: [
    { where: "Delhi Technological University", what: "M.Des, Interaction Design", when: "2027" },
    { where: "GBPIET", what: "B.Tech, Mechanical Engineering", when: "2022" },
    { where: "Delhi Public School, RK Puram", what: "Science", when: "2018" },
  ] satisfies ResumeEntry[],
  skills: [
    "UX Research",
    "Data Interpretation",
    "Heuristic Evaluation",
    "Wireframing",
    "Branding & Identity",
    "Usability Testing",
    "UX/UI",
    "Game design",
  ],
  tools: ["Framer", "FigJam", "Figma", "Claude Design", "Unity", "Canva"],
};

// The Contact folder's short note, in Ananya's words (15 Nov; no time zone needed)
export const CONTACT_NOTE = "I'm open to interaction design, UI/UX and digital product design roles, anywhere in India.";

// Her resume as a PDF, for "download pdf" (15 Nov: the current one, phone number and all;
// she will swap in a copy without it later)
export const RESUME_PDF = "/files/ananya-bhatt-resume.pdf";

// Ways to reach Ananya, for the Contact folder (Behance dropped 8 Nov). The email copies
// on click; the others open in a new tab.
export const CONTACT_LINKS = [
  { label: "LinkedIn", value: "ananya-bhatt-dsgn", href: "https://www.linkedin.com/in/ananya-bhatt-dsgn/" },
  { label: "Instagram", value: "@ananyabhatt90", href: "https://www.instagram.com/ananyabhatt90/" },
];
