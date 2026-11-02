import type { Metadata } from "next";
import { Kalam, Khand } from "next/font/google";
import "./globals.css";

const khand = Khand({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-khand" });
const kalam = Kalam({ weight: ["400"], subsets: ["latin"], variable: "--font-kalam" });

export const metadata: Metadata = {
  title: "Ananya Bhatt",
  description: "A portfolio that feels like sitting at my desk.",
};

// Runs before the first paint so the page never flashes the wrong theme: the visitor's
// remembered choice (lib/useTheme.ts), else the system setting.
const themeScript = `(function(){var t=null;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark"){try{t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){t="light"}}document.documentElement.setAttribute("data-theme",t)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${khand.variable} ${kalam.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=supreme@400,401,700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
