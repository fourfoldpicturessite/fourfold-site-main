"use client";

import { usePathname } from "next/navigation";

/**
 * The current page's path, with the home page always "/". When Vercel re-renders the home page in
 * the background it reports the path as "/index", so the server would draw the ordinary page
 * layout while the browser draws the home one, and React complains the two don't match.
 */
export function usePagePath() {
  const pathname = usePathname() ?? "/";
  return pathname === "/index" || pathname === "" ? "/" : pathname;
}
