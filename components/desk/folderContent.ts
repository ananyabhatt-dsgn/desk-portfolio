// What each open folder holds (master doc Components, Folder views). Interior pages are
// an open item, so most of it is placeholder copy marked TBD; the structure and the Side
// ventures hobby names come from the docs, the resume and contact links from Ananya.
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
    {
      where: "Mool Pachaan: Cultural Identity System for Uttarakhand",
      what: "UX research, self-initiated project",
      when: "2026",
      points: [
        "Conducted mixed-method research: a survey of 92 respondents, interviews and a review of 4 academic studies on sense of place and culturally adaptive design",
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
