import { notFound } from "next/navigation";

/** Any address the site doesn't have lands on its own 404, inside the site's frame. */
export default function Missing() {
  notFound();
}
