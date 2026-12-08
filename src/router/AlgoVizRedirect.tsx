import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { algoVizTarget } from "./algoVizTarget";

export default function AlgoVizRedirect() {
  const { pathname, search } = useLocation();
  const target = algoVizTarget(pathname, search);
  useEffect(() => { window.location.replace(target); }, [target]);
  return <main aria-busy="true" style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}><p>Opening AlgoViz… <a href={target}>Continue to AlgoViz</a></p></main>;
}
