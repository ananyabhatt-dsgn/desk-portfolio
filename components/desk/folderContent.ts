// What each open folder holds (master doc Components, Folder views). Interior pages are
// an open item, so most of it is placeholder copy marked TBD; the structure comes from the
// docs, the resume and contact links from Ananya.
//
// highlight: the index highlighter stroke for that folder (Open decisions item 14).

import { fetchOnce } from "@/lib/onDemand";

// The pages themselves live in content/ (one folder each, 8 Dec), made into
// lib/content.generated.json by scripts/build-content.mjs, and come over the network when a
// folder is opened (30 Dec: app/data/folders for the previews, app/data/pages for one page).
export type ContentImage = { src: string; w: number; h: number; zoom?: string; set?: string; blur?: string };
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
export type CaseStudySummary = Omit<CaseStudy, "blocks"> & { turn?: string };

export type FolderContent =
  | { kind: "index"; highlight: string; items: string[]; tags: string[]; pages: CaseStudySummary[]; pageLabel: string; note?: string }
  | { kind: "resume"; highlight: string }; // also holds the contact details (1 Dec)

const index = (pages: CaseStudySummary[], highlight: string, pageLabel: string, note?: string): FolderContent => ({
  kind: "index",
  highlight,
  pages,
  items: pages.map((p) => p.title),
  tags: pages.map((p) => p.tag ?? ""),
  pageLabel,
  note,
});

export async function loadFolder(name: string): Promise<FolderContent> {
  if (name === "Resume") return { kind: "resume", highlight: "var(--index-highlight-yellow)" };
  if (name === "Projects") return index(await fetchOnce("/data/folders/projects"), "var(--index-highlight-pink)", "Case study");
  // Renamed from Half baked (9 Dec, Ananya): side ideas outside her main field, made for fun
  return index(await fetchOnce("/data/folders/explorations"), "var(--index-highlight-yellow)", "Exploration", "Ideas outside my main field, made for fun.");
}
export const loadPage = (slug: string) => fetchOnce<CaseStudyBlock[]>(`/data/pages/${slug}`);

// Ananya's resume (her PDF, 8 Nov), typed out for the Resume folder's page. Her phone
// number is left out: no phone number on a public site (master doc decision log).
type ResumeEntry = { where: string; what: string; when: string; points?: string[] };

export const RESUME = {
  // Matches her resume of 29 Dec 2026 (public/files/ananya-bhatt-resume.pdf). The clinic
  // queue project can be shared from 29 Dec (Ananya).
  name: "Ananya Bhatt",
  role: "Interaction Designer, M.Des Interaction Design, DTU 2027",
  place: "Delhi, India",
  about:
    "I studied mechanical engineering, then moved into interaction design. I like finding the exact moment people get stuck and designing for it: reading a health policy, holding an investment through a market fall, or waiting in a clinic queue.",
  experience: [
    {
      where: "Divine Lab, Department of Design, IIT Delhi",
      what: "UX Research & Design Intern",
      when: "Dec 2025 to Feb 2026",
      points: [
        "Drafted faculty interview guides on mid-career learners, covering drop-off signals, support needs and assessment, for IIT Delhi's AI-led UX and CX executive programme",
        "Structured content for 12 modules and produced instructional videos showing AI-generated design artefacts for working professionals",
        "Audited IIT Delhi's brand and tested 3 visual directions for course materials through moodboards and Figma Make prototypes",
      ],
    },
  ] satisfies ResumeEntry[],
  projects: [
    {
      where: "A queue everyone can see",
      what: "Product design assignment, solo, 3 days",
      when: "2026",
      points: [
        "Changed the brief from predicting wait times to showing the live queue, after research showed visits run 3 to 45 minutes and complaints start when the order changes",
        "Designed one queue shown in three places (the receptionist's phone, the patient's phone and a waiting-room screen), all updated by a single \"Send in\" tap",
        "Tested 6 tricky situations in simulations; dropped \"warn everyone\" after 45% false alarms, and kept a missed turn's place for 30 minutes",
      ],
    },
    {
      where: "ims: Health insurance explained when it matters",
      what: "Semester project, solo, 1 week",
      when: "2026",
      points: [
        "Mapped 4 moments when a family can still act on their health policy, after finding people misread their cover despite India's mandated policy summaries",
        "Designed a form check that flags an undeclared condition while it can still be fixed, and an emergency mode that leads with the 24-hour deadline to tell the insurer",
        "Explored 12 Home screen directions with AI; in my own checks, a coverage question took 3 taps instead of 7 steps",
      ],
    },
    {
      where: "SIP pause: Helping young investors stay calm when markets fall",
      what: "Groww concept, team of 4",
      when: "2026",
      points: [
        "Led UX research that shaped each screen; we picked the first market fall to design for, out of 3 points where investors stop SIPs",
        "Proposed showing the investor's own goal note only from the third skip, after the first version felt invasive",
        "Ran 2 of 6 moderated usability sessions; findings led to 7 changes, such as replacing a growth projection with a plain total",
      ],
    },
    {
      where: "Devbhoomi: Mool Pachaan, a cultural design system for Uttarakhand",
      what: "Self-initiated, solo, 2 months",
      when: "2026",
      points: [
        "Surveyed 93 people and interviewed 6; 97% said young people are losing touch with Pahadi culture",
        "Dropped a planned app after research showed communities already connect online and the gap was in public spaces",
        "Built a design system template with type, colour, iconography, 3 example marks, and labels for ceremonial, shared and open motifs",
      ],
    },
  ] satisfies ResumeEntry[],
  education: [
    { where: "Delhi Technological University", what: "M.Des, Interaction Design", when: "2027" },
    { where: "GBPIET", what: "B.Tech, Mechanical Engineering", when: "2022" },
    { where: "Delhi Public School, RK Puram", what: "Science", when: "2018" },
  ] satisfies ResumeEntry[],
  // Grouped as in her 29 Dec resume
  skills: [
    { group: "Research", items: "Surveys, interviews, usability testing, heuristic evaluation, accessibility audits" },
    { group: "Design", items: "Interaction design, information architecture, user flows, wireframing, prototyping, design systems" },
    { group: "AI and build", items: "AI-assisted UI exploration, Claude Code, Figma Make, Claude Design" },
  ],
  tools: ["Figma", "FigJam", "Framer", "Blender", "Unity", "Canva"],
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
