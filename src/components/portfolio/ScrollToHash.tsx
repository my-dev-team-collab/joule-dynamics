import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollToHash } from "@/lib/portfolio-scroll";

export function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (pathname === "/") return;
    // A case study is an overlay on the home page, not a new page: the
    // background must stay exactly where it was when the case opens, so
    // case routes never scroll to the top.
    if (pathname.startsWith("/case-studies/")) return;
    if (hash) {
      scrollToHash(hash);
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);

  return null;
}
