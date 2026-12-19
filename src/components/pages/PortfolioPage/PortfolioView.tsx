import { getGalleries } from "@/lib/galleries";
import PortfolioIndex from "./PortfolioIndex";

/** The second way to browse: every couple as a text index, beside the home page's scatter. */
export default async function PortfolioView() {
  const galleries = await getGalleries();
  return (
    <>
      <h1 className="sr-only">
        Luxury destination wedding portfolio: weddings across India, the USA
        and around the world
      </h1>
      <PortfolioIndex galleries={galleries} />
    </>
  );
}
