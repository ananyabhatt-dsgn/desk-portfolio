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
    p = fetch(url).then((r) => {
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
