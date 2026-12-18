import type { Metadata } from "next";
import InquireView from "@/components/pages/InquirePage/InquireView";
import { getInquire } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/inquire" },
  title: "Inquire",
  description:
    "Begin your inquiry with Fourfold Pictures: share your dates, venue and story for wedding films and photography in India and worldwide.",
};

export default async function Page() {
  return <InquireView content={await getInquire()} />;
}
