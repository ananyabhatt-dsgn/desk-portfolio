import CONTENT from "@/lib/content.generated.json";
import type { CaseStudy, CaseStudySummary } from "@/components/desk/folderContent";

// What a folder shows when it opens (30 Dec): its index and each page's preview, without the
// full case studies (those are app/data/pages). Made when the site is built, kept at the
// server nearest the visitor, and fetched only when someone goes for the folder.
export const dynamic = "force-static";
export const dynamicParams = false;

const FOLDERS = { projects: CONTENT.projects, explorations: CONTENT.halfBaked } as unknown as Record<string, CaseStudy[]>;
export const generateStaticParams = () => Object.keys(FOLDERS).map((folder) => ({ folder }));

export async function GET(_: Request, { params }: { params: Promise<{ folder: string }> }) {
  const { folder } = await params;
  return Response.json(
    FOLDERS[folder].map(({ blocks, ...page }): CaseStudySummary => {
      const turn = blocks.find((b) => b.kind === "turn");
      return { ...page, turn: turn && "text" in turn ? turn.text : undefined };
    }),
  );
}
