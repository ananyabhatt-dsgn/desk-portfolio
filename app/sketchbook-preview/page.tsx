import { notFound } from "next/navigation";
import SketchbookPreview from "@/components/sketchbook/SketchbookPreview";
import { readArtworks } from "@/components/sketchbook/readArtworks";

// A test bench for the open sketchbook while it is built on its own branch: the desk render
// behind, a stand-in closed book to click. Only while developing; the live site has none.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <SketchbookPreview artworks={readArtworks()} />;
}
