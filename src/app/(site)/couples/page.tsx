import type { Metadata } from "next";
import PortfolioView from "@/components/pages/PortfolioPage/PortfolioView";

export const metadata: Metadata = {
  alternates: { canonical: "/couples" },
  title: "Portfolio",
  description:
    "Every couple Fourfold Pictures has filmed and photographed, by name and place: weddings across India and around the world.",
};

export default function Page() {
  return <PortfolioView />;
}
