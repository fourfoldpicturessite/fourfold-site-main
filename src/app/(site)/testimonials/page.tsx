import type { Metadata } from "next";
import TestimonialsView from "@/components/pages/TestimonialsPage/TestimonialsView";
import { getTestimonials } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/testimonials" },
  title: "Testimonials",
  description:
    "Couples filmed and photographed by Fourfold Pictures, in their own words.",
};

export default async function Page() {
  return <TestimonialsView content={await getTestimonials()} />;
}
