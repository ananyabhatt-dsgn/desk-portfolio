import type { Metadata } from "next";
import { Fraunces, Khand, La_Belle_Aurore, Special_Elite } from "next/font/google";
import "./globals.css";

const khand = Khand({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-khand" });
// Headings and quotes inside the folders and the reading view (8 Dec, option C of four)
const fraunces = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--font-fraunces" });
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${khand.variable} ${fraunces.variable} ${laBelleAurore.variable} ${specialElite.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=supreme@400,401,700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
