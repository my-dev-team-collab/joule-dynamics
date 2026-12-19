// The logo lives in one place: public/joule-dynamics.svg. These components
// render that file, so the mark never drifts into a copy (inline SVG or a
// text stand-in) again.
export const LogoIcon = ({ className = "" }: { className?: string }) => (
  <img src="/joule-dynamics.svg" alt="" aria-hidden="true" className={className} />
);

export const LogoLockup = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2 ${className}`} aria-hidden="true">
    <img src="/joule-dynamics.svg" alt="" className="h-5 w-auto" />
    <span className="font-heading text-lg font-bold tracking-tight text-foreground">
      Joule Dynamics
    </span>
  </span>
);
