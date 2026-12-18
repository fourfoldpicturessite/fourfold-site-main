import type { Metadata } from "next";
import TermsView from "@/components/pages/LegalPage/TermsView";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms & Conditions",
  description:
    "The terms for using the Fourfold Pictures website and the photographs and films on it.",
};

export default function Page() {
  return <TermsView />;
}
