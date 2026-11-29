import { getGalleries } from "@/lib/galleries";
import HomeScatter from "./HomeScatter";

/**
 * Home: every couple, one at a time, scattered down the page under the fixed Fourfold / Pictures
 * wordmark. No text beyond each couple's name; the footer carries the invitation to get in touch.
 */
export default async function HomeView() {
  const galleries = await getGalleries();

  return (
    <>
      <h1 className="sr-only">
        Fourfold Pictures: wedding films and photography
      </h1>
      <HomeScatter galleries={galleries} />
    </>
  );
}
