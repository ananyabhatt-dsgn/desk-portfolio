import { readArtworks } from "@/components/sketchbook/readArtworks";

// The sketchbook's pages as a list, made when the site is built: the open sketchbook
// fetches it, so adding an artwork folder (and building again) adds a page.
export const dynamic = "force-static";

export function GET() {
  return Response.json(readArtworks());
}
