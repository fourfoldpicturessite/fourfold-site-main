import { getGalleries } from "@/lib/galleries";
import HomeWall from "./HomeWall";

/**
 * Home: the wall, every couple's cover in even columns under the centred feather logo. The footer
 * carries the invitation to get in touch.
 */
export default async function HomeView() {
  const galleries = await getGalleries();

  return (
    <>
      <h1 className="sr-only">
        Fourfold Pictures: wedding films and photography
      </h1>
      <HomeWall galleries={galleries} />
    </>
  );
}
