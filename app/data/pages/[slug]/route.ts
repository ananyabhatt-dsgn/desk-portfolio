import CONTENT from "@/lib/content.generated.json";
import type { CaseStudy } from "@/components/desk/folderContent";

// One full case study (30 Dec), fetched when it is about to be read. Made when the site is built.
export const dynamic = "force-static";
export const dynamicParams = false;

const PAGES = [...CONTENT.projects, ...CONTENT.halfBaked] as unknown as CaseStudy[];
export const generateStaticParams = () => PAGES.map(({ slug }) => ({ slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return Response.json(PAGES.find((p) => p.slug === slug)!.blocks);
}
