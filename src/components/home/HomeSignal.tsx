import { useEffect, useState } from "react";

type Props = {
  sectionIds: string[];
  onActiveChange: (id: string) => void;
};

export function HomeSignal({ sectionIds, onActiveChange }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) onActiveChange(visible.target.id);
    }, { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.1, 0.5, 1] });

    sections.forEach((section) => observer.observe(section));
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [onActiveChange, sectionIds]);

  // Render the same markup on server and client. Returning null on the
  // server (where IntersectionObserver is undefined) while rendering the
  // div in the browser made hydration fail with React error #418: the
  // client tree had an extra <div class="home-signal"> the server HTML
  // did not. The observer is only wired up in the effect above, so
  // rendering the div unconditionally is safe when the API is missing.
  return (
    <div className="home-signal" aria-hidden="true">
      <div className="home-signal-track">
        <span className="home-signal-fill" style={{ transform: `scaleY(${progress})` }} />
      </div>
      <ol>
        {sectionIds.map((id, index) => (
          <li key={id} data-section-index={index + 1} />
        ))}
      </ol>
    </div>
  );
}
