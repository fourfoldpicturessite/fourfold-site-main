import type { Metadata } from "next";
import FaqView from "@/components/pages/FaqPage/FaqView";
import JsonLd from "@/components/seo/JsonLd";
import { getFaq } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ: Destination Wedding Photography & Films",
  description:
    "How Fourfold Pictures works: destination weddings in the USA, India and abroad, booking, travel, photography and films, delivery and albums.",
};

export default async function Page() {
  const content = await getFaq();
  // Every question and answer, so Google and AI assistants can quote them directly.
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.groups
      .flatMap((group) => group.items)
      .map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
  };
  return (
    <>
      <JsonLd data={faq} />
      <FaqView content={content} />
    </>
  );
}
