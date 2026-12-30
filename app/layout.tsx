import type { Metadata } from "next";
import { Fraunces, Khand, La_Belle_Aurore, Special_Elite } from "next/font/google";
import { img } from "@/lib/img";
import REST from "@/lib/rest.json";
import { PHONE } from "@/lib/viewport-query";
import "./globals.css";

const khand = Khand({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-khand" });
// Headings and quotes inside the folders and the reading view (8 Dec, option C of four). Not on the
// desk itself, so it comes when someone goes for a folder (DeskScene, fetchFolder)
const fraunces = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--font-fraunces", preload: false });
// The handwriting font (16 Nov, chosen from Ananya's shortlist, replacing Kalam)
const laBelleAurore = La_Belle_Aurore({ weight: ["400"], subsets: ["latin"], variable: "--font-la-belle-aurore" });
// Typewriter letters for the name stamp on the Projects folder only (15 Nov)
const specialElite = Special_Elite({ weight: ["400"], subsets: ["latin"], variable: "--font-special-elite" });

export const metadata: Metadata = {
  // the live address, so the share preview's picture link is complete
  metadataBase: new URL("https://ananyabhatt.vercel.app"),
  title: "Ananya Bhatt",
  description: "A portfolio that feels like sitting at my desk.",
};

// Runs before the first paint so the page never flashes the wrong theme: the visitor's
// remembered choice (lib/useTheme.ts), else the system setting. It also marks the first
// load of the session, when the desk objects settle in (lib/useSettle.ts).
const themeScript = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark"){try{t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){t="light"}}d.setAttribute("data-theme",t);try{if(!sessionStorage.getItem("desk-settled"))d.setAttribute("data-intro","play")}catch(e){}})()`;

// The desk's own picture, asked for before anything else on the page (30 Dec, optimisation):
// the one for this screen and light. On the first visit the desk settles in piece by piece, so
// it is the bare desk; after that it is the desk at rest.
const first = (name: string, px: number, view: "desk" | "deskPhone") => {
  const { srcSet, sizes } = img(`/render/${name}.webp`, px, view);
  return [srcSet, sizes];
};
const FIRST = [
  [first("bg", 2080, "desk"), first("bg-night", 2080, "desk"), first("rest", REST.desk.frame[2], "desk"), first("rest-night", REST.desk.frame[2], "desk")],
  [first("bg-phone", 630, "deskPhone"), first("bg-phone-night", 630, "deskPhone"), first("rest-phone", REST.phone.frame[2], "deskPhone"), first("rest-phone-night", REST.phone.frame[2], "deskPhone")],
];
const firstPicture = `(function(){if(location.pathname!=="/")return;var d=document.documentElement,p=${JSON.stringify(FIRST)}[matchMedia("${PHONE}").matches?1:0][(d.dataset.intro?0:2)+(d.dataset.theme==="dark"?1:0)],l=document.createElement("link");l.rel="preload";l.as="image";l.setAttribute("imagesrcset",p[0]);l.setAttribute("imagesizes",p[1]);l.setAttribute("fetchpriority","high");document.head.appendChild(l)})();`;
// The Supreme font's stylesheet is added by script, so the page never waits for Fontshare: if
// their server is slow or down (it starts as a print stylesheet, which no browser waits for), the words show in the fallback font until it answers (31 Dec)
const SUPREME = "https://api.fontshare.com/v2/css?f[]=supreme@400,401,700&display=swap";
const supreme = `(function(){var l=document.createElement("link");l.rel="stylesheet";l.href="${SUPREME}";l.media="print";l.onload=function(){l.media="all"};document.head.appendChild(l)})();`;
// A browser too old for the small pictures (AVIF) gets the original instead
const oldBrowser = `addEventListener("error",function(e){var t=e.target,f=t&&t.getAttribute&&t.getAttribute("data-f");if(!f)return;t.removeAttribute("data-f");if(t.tagName==="IMG"){var p=t.parentNode;if(p&&p.tagName==="PICTURE")p.querySelectorAll("source").forEach(function(s){s.setAttribute("srcset",s.getAttribute("data-f")||f)});t.removeAttribute("srcset");t.src=f}else t.setAttribute("href",f)},true);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${khand.variable} ${fraunces.variable} ${laBelleAurore.variable} ${specialElite.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + ";" + firstPicture + supreme + oldBrowser }} />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <noscript>
          <link rel="stylesheet" href={SUPREME} />
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
