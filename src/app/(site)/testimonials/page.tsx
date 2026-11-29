import type { Metadata } from "next";
import TestimonialsView from "@/components/pages/TestimonialsPage/TestimonialsView";

export const metadata: Metadata = {
  title: "Testimonials",
  description:
    "Couples filmed and photographed by Fourfold Pictures, in their own words.",
};

export default function Page() {
  return <TestimonialsView />;
}
