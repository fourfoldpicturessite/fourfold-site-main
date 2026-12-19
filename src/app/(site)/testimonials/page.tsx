import type { Metadata } from "next";
import TestimonialsView from "@/components/pages/TestimonialsPage/TestimonialsView";
import { getTestimonials } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/testimonials" },
  title: "Reviews from Our Couples",
  description:
    "Reviews from couples whose weddings Fourfold Pictures photographed and filmed in the USA, India and around the world, in their own words.",
};

export default async function Page() {
  return <TestimonialsView content={await getTestimonials()} />;
}
