import type { ReactNode } from "react";

/* Shared Direction A (Warm Operator) status pieces. Taken is amber,
   open and live is teal, and links use the shared blue token. */

type PillProps = {
  label?: string;
};

export function TakenPill({ label = "Taken" }: PillProps) {
  return <span className="jd-status-taken">{label}</span>;
}

export function OpenPill({ label = "Open" }: PillProps) {
  return <span className="jd-status-open">{label}</span>;
}

type DemandBarProps = {
  value: number;
  label?: string;
  caption?: string;
};

export function DemandBar({ value, label, caption }: DemandBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      {label && (
        <p className="jd-demand-label">
          <span>{label}</span>
          <span>{`${clamped}%`}</span>
        </p>
      )}
      <span
        className="jd-demand-bar"
        role="meter"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Demand"}
      >
        <span style={{ width: `${clamped}%` }} />
      </span>
      {caption && <p className="jd-proof-source">{caption}</p>}
    </div>
  );
}

type ProofCardProps = {
  value: string;
  label: string;
  source: string;
  system?: string;
  children?: ReactNode;
};

export function ProofCard({ value, label, source, system, children }: ProofCardProps) {
  return (
    <article className="jd-warm-card jd-proof-card">
      <span className="jd-proof-tick" aria-hidden="true">✓</span>
      {system && <p className="jd-proof-system">{system}</p>}
      <p className="jd-proof-value">{value}</p>
      <p className="jd-proof-label">{label}</p>
      <p className="jd-proof-source">{`Source: ${source}`}</p>
      {children}
    </article>
  );
}
