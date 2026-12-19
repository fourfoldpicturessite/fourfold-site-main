import type { Metadata } from "next";
import InquireView from "@/components/pages/InquirePage/InquireView";
import { getInquire } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/inquire" },
  title: "Inquire: Book a Luxury Wedding Photographer & Filmmaker",
  description:
    "Tell Fourfold Pictures about your wedding: dates, venue and story. Luxury destination wedding photography and films in the USA, India, Bahrain, Italy and worldwide.",
};

export default async function Page() {
  return <InquireView content={await getInquire()} />;
}
