import type { Metadata } from "next";
import NotFoundDesk from "@/components/NotFoundDesk";

export const metadata: Metadata = { title: "Page not found, Ananya Bhatt" };

export default function NotFound() {
  return <NotFoundDesk />;
}
