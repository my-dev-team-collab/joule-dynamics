export function scrollHomeHash(
  hash: string,
  documentRef: Document = document,
  windowRef: Window = window,
): boolean {
  const id = hash.replace(/^#/, "");
  const target = documentRef.getElementById(id);
  if (!target) return false;

  const header = documentRef.querySelector<HTMLElement>(".home-header");
  const offset = (header?.getBoundingClientRect().height ?? 56) + 8;
  const top = target.getBoundingClientRect().top + windowRef.scrollY - offset;
  const reduceMotion = windowRef.matchMedia("(prefers-reduced-motion: reduce)").matches;
  windowRef.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  return true;
}

export function isCaseHash(hash: string): boolean {
  return /^#case-[a-z0-9-]+$/i.test(hash);
}
