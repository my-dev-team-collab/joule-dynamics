import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollToHash } from "@/lib/portfolio-scroll";

export function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (pathname === "/") return;
    if (hash) {
      scrollToHash(hash);
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);

  return null;
}
