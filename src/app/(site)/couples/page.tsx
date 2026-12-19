import type { Metadata } from "next";
import PortfolioView from "@/components/pages/PortfolioPage/PortfolioView";

export const metadata: Metadata = {
  alternates: { canonical: "/couples" },
  title: "Luxury Wedding Portfolio: USA, India, Italy & Bahrain",
  description:
    "Luxury destination weddings photographed and filmed by Fourfold Pictures: California, Florida, Udaipur, Jaipur, Lake Como, Bahrain, Bali and beyond.",
};

export default function Page() {
  return <PortfolioView />;
}
