// The address follows the case study on screen, so it can be copied and shared (29 Dec)
export function syncAddress(slug: string | undefined) {
  const url = new URL(window.location.href);
  if ((url.searchParams.get("work") ?? undefined) === slug) return;
  if (slug) url.searchParams.set("work", slug);
  else url.searchParams.delete("work");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
}
