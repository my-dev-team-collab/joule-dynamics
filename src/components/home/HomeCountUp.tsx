import { useEffect, useRef } from "react";

// Evidence text that starts with a figure, for example "113 pages
// processed" or "99.7% successful processing". The number counts up from
// zero when the item scrolls into view. The final value is always the
// rendered text, so the server render, the first client render and the
// reduced-motion path are identical; the animation only rewrites the
// number's textContent through a ref after mount, never through state.
const LEADING_NUMBER = /^(\d[\d,]*\.?\d*)/;

function formatValue(value: number, decimals: number): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function HomeCountUp({ text }: { text: string }) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const match = LEADING_NUMBER.exec(text);

  useEffect(() => {
    const parsed = LEADING_NUMBER.exec(text);
    if (!parsed || !numberRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    const raw = parsed[1].replace(/,/g, "");
    const target = Number.parseFloat(raw);
    if (!Number.isFinite(target)) return;
    const decimals = raw.includes(".") ? (raw.split(".")[1]?.length ?? 0) : 0;
    const node = numberRef.current;
    let raf = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 900;
      const tick = () => {
        // Read the clock directly instead of trusting the rAF
        // timestamp: in some environments the two clocks disagree and
        // the first frames went negative.
        const progress = Math.max(0, Math.min(1, (performance.now() - start) / duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = formatValue(target * eased, decimals);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);

  if (!match) return <>{text}</>;
  return (
    <>
      <span ref={numberRef}>{match[1]}</span>
      {text.slice(match[1].length)}
    </>
  );
}
