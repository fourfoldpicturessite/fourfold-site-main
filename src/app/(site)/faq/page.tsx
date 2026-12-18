import type { Metadata } from "next";
import FaqView from "@/components/pages/FaqPage/FaqView";
import { getFaq } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ",
  description:
    "Booking, travel, coverage, delivery and albums: the questions couples ask Fourfold Pictures most.",
};

export default async function Page() {
  return <FaqView content={await getFaq()} />;
}
