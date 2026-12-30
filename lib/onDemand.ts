// Loading things only when someone goes for them (30 Dec, optimisation): the code of a view,
// and the data it shows, come over the network on the first hover, touch or click and are then
// kept for the visit.

// A view's code. load() fetches it once; get() gives it if it has arrived.
export function piece<T>(loader: () => Promise<T>) {
  let value: T | undefined;
  let pending: Promise<T> | undefined;
  return {
    get: () => value,
    load: () =>
      (pending ??= loader().then(
        (v) => (value = v),
        (e) => {
          pending = undefined; // a dropped connection: the next try starts again
          throw e;
        },
      )),
  };
}

// Data from the site's own endpoints (app/data)
const pending = new Map<string, Promise<unknown>>();
export function fetchOnce<T>(url: string): Promise<T> {
  let p = pending.get(url) as Promise<T> | undefined;
  if (!p) {
    p = fetch(url, { signal: AbortSignal.timeout?.(10000) }).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json() as Promise<T>;
    });
    p.catch(() => pending.delete(url));
    pending.set(url, p);
  }
  return p;
}

export const within = (ms: number, p: Promise<unknown>) =>
  Promise.race([p.catch(() => {}), new Promise((r) => setTimeout(r, ms))]);

// While something clicked is still on its way, the pointer says so (globals.css)
let waiting = 0;
export async function busy<T>(p: Promise<T>): Promise<T> {
  const root = document.documentElement;
  waiting++;
  const t = setTimeout(() => waiting && root.setAttribute("data-busy", ""), 120);
  try {
    return await p;
  } finally {
    clearTimeout(t);
    if (--waiting === 0) root.removeAttribute("data-busy");
  }
}

// Opening something that was clicked: one at a time across the desk and the board, so two
// things never open at once. False if another is still on its way, or if this one could not
// come; then a small note says so (components/OpenNote.tsx) and the next click tries again.
export const NOT_OPENED = "not-opened";
let opening = false;
export async function arrived(fetchIt: () => Promise<unknown>): Promise<boolean> {
  if (opening) return false;
  opening = true;
  let late: ReturnType<typeof setTimeout> | undefined;
  try {
    const tooLong = new Promise((_, no) => (late = setTimeout(() => no(new Error("too long")), 12000)));
    await busy(Promise.race([fetchIt(), tooLong]));
    return true;
  } catch (e) {
    if (!(await reloadIfOld(e))) window.dispatchEvent(new Event(NOT_OPENED));
    return false;
  } finally {
    clearTimeout(late);
    opening = false;
  }
}

// A tab left open while a new version of the site went up asks for code files that are gone.
// If the site itself still answers, load the page again (at most once a minute).
async function reloadIfOld(e: unknown) {
  if (!(e instanceof Error) || !/chunk|dynamically imported|module script/i.test(`${e.name} ${e.message}`)) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem("reloaded-at") ?? 0) < 60000) return false;
    const r = await fetch("/", { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout?.(5000) });
    if (!r.ok) return false;
    sessionStorage.setItem("reloaded-at", String(Date.now()));
  } catch {
    return false; // no network
  }
  window.location.reload();
  return true;
}
