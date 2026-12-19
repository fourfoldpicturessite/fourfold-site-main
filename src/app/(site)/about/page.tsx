import type { Metadata } from "next";
import AboutView from "@/components/pages/AboutPage/AboutView";
import { getAbout } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About Gaurav & Priyanka Shukla, Destination Wedding Photographers",
  description:
    "Fourfold Pictures is the studio of Gaurav and Priyanka Shukla, named among the DWP Insider Powerlist's Top 50 Global Destination Wedding Photographers.",
};

export default async function Page() {
  return <AboutView content={await getAbout()} />;
}
