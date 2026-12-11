import type { Metadata } from "next";
import NotFoundView from "@/components/pages/NotFoundPage/NotFoundView";
import { getSiteSettings } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default async function NotFound() {
  const { notFound } = await getSiteSettings();
  return <NotFoundView content={notFound} />;
}
