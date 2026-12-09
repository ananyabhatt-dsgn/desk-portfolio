// The sketchbook's artworks are data (8 Dec): one folder each in public/sketchbook/artworks,
// holding image.webp (or .jpg / .png) and about.txt (title, year, medium, caption, one per
// line as "key: value"). Folders are shown in name order, so 01-, 02-, ... set the order.
// Adding a folder adds a page; nothing is rendered again. docs/sketchbook-artworks.md.

export type Artwork = {
  slug: string; // the folder's name
  src: string; // the image, as the site serves it
  title: string;
  year: string;
  medium: string;
  caption: string;
  alt: string; // what the drawing shows, for screen readers (titles aren't shown yet, 9 Dec)
};

// The words a screen reader says for a page, from about.txt
export const artworkAlt = (a: Artwork) =>
  [a.title, a.alt, a.medium, a.year].filter((s) => s && s !== "TBD").join(", ");
