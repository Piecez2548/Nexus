// AlgoViz is developed and deployed as its own site; Nexus only links to it.
export const ALGOVIZ_URL = "https://algoviz-brown-kappa.vercel.app";

/** Maps an old embedded address (/algoviz/sorting?x=1) to the same page on the AlgoViz site. */
export function algoVizTarget(pathname: string, search: string): string {
  const rest = pathname.replace(/^\/algoviz/, "").replace(/\/+$/, "");
  return `${ALGOVIZ_URL}${rest || "/"}${search}`;
}
