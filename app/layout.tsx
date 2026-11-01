import type { Metadata } from "next";
import { Kalam, Khand } from "next/font/google";
import "./globals.css";

const khand = Khand({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-khand" });
const kalam = Kalam({ weight: ["400"], subsets: ["latin"], variable: "--font-kalam" });

export const metadata: Metadata = {
  title: "Ananya Bhatt",
  description: "A portfolio that feels like sitting at my desk.",
};

// Runs before the first paint so the page never flashes the wrong theme.
// First visit follows the system setting (remembering the choice comes with the lamp, Step 8).
const themeScript = `(function(){try{var d=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()`;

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
