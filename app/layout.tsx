import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ananya Bhatt",
  description: "A portfolio that feels like sitting at my desk.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
