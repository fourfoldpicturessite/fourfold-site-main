import type { Metadata } from "next";
import HomeView from "@/components/pages/HomePage/HomeView";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomeView />;
}
