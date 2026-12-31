import { Award as AwardIcon, GraduationCap } from "lucide-react";
import type {
  AcademicEducation,
  Award,
  Membership,
  ProfessionalCertification,
} from "@/types/data";
import { MetricBasisChip } from "./MetricBasisChip";
import { isVisibleMetric } from "@/data/metrics";

interface EducationCredentialsSectionProps {
  education?: AcademicEducation;
  certifications: ProfessionalCertification[];
  awards: Award[];
  memberships: Membership[];
}

function formatDate(date: string) {
  if (/^\d{4}$/.test(date)) return date;
  const normalizedDate = /^\d{4}-\d{2}$/.test(date) ? `${date}-01` : date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${normalizedDate}T00:00:00Z`));
}

function formatMonthYear(date: string) {
  const normalizedDate = /^\d{4}-\d{2}$/.test(date) ? `${date}-01` : date;
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${normalizedDate}T00:00:00Z`));
}

function isExpired(certification: ProfessionalCertification) {
  const date = certification.renewedUntil ?? certification.expires;
  if (!date) return false;
  return new Date(`${date}T00:00:00Z`).getTime() < Date.now();
}

function getExpiryText(certification: ProfessionalCertification) {
  const date = certification.renewedUntil ?? certification.expires;
  if (!date) return certification.renewalNote;
  // An expired credential must never read as current: it carries the
  // month and year it expired, in plain words.
  if (isExpired(certification)) return `Expired ${formatMonthYear(date)}`;
  return `Valid until ${formatDate(date)}`;
}

export function EducationCredentialsSection({
  education,
  certifications,
  awards,
  memberships,
}: EducationCredentialsSectionProps) {
  if (!education && certifications.length === 0 && awards.length === 0 && memberships.length === 0) {
    return null;
  }

  return (
    <section id="education" className="scroll-mt-24 space-y-8 border-t border-border pt-8">
      <header className="space-y-1">
        <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          // CREDENTIALS
        </p>
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          <GraduationCap className="size-6 text-primary" />
          <span>Education and selected credentials</span>
        </h2>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {education && (
          <article className="space-y-4 rounded-sm border border-border bg-card p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <GraduationCap className="size-4" />
              <span>UNIVERSITY DEGREE</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-foreground">{education.degree}</h3>
              <p className="font-semibold text-primary">{education.honors}</p>
              <p className="text-sm text-muted-foreground">{education.institution}</p>
              <p className="text-sm font-mono text-muted-foreground">
                {education.timeline}
                {education.graduated ? ` · Graduated ${education.graduated}` : ""}
              </p>
            </div>

            {education.distinctions && education.distinctions.length > 0 && (
              <ul className="space-y-1 border-t border-border pt-3">
                {education.distinctions.map((distinction) => (
                  <li key={distinction} className="text-sm leading-relaxed text-foreground">
                    {distinction}
                  </li>
                ))}
              </ul>
            )}

            {education.finalProject && (
              <div className="space-y-3 border-t border-border pt-3">
                <h4 className="text-sm font-semibold text-foreground">
                  {education.finalProject.title}
                </h4>
                <p className="text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                  {education.finalProject.summary}
                </p>
                <ul className="space-y-2">
                  {education.finalProject.metrics
                    .filter(isVisibleMetric)
                    .map((metric, index) => (
                      <li key={`${metric.text}-${index}`} className="space-y-1">
                        <p className="text-sm leading-relaxed text-foreground">{metric.text}</p>
                        <MetricBasisChip basis={metric.basis} />
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {memberships.length > 0 && (
              <div className="space-y-2 border-t border-border pt-3">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Memberships
                </h4>
                <ul className="space-y-2">
                  {memberships.map((membership) => (
                    <li key={membership.id} className="text-sm text-foreground">
                      {membership.grade}, {membership.organization}
                      <span className="block text-xs text-muted-foreground">
                        Since {formatDate(membership.since)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        )}

        {certifications.length > 0 && (
          <section
            className="space-y-4 rounded-sm border border-border bg-card p-5 sm:p-6 lg:col-span-7"
            aria-labelledby="portfolio-certifications-heading"
          >
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <AwardIcon className="size-4" />
              <h3 id="portfolio-certifications-heading">PROFESSIONAL CERTIFICATIONS</h3>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {certifications.map((certification) => {
                const expiryText = getExpiryText(certification);
                const expired = isExpired(certification);
                const content = (
                  <>
                    <span className="text-sm font-semibold leading-snug text-foreground">
                      {certification.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {certification.issuer} · {certification.issued || certification.year}
                    </span>
                    {expiryText && (
                      <span
                        className={
                          expired
                            ? "w-fit rounded-sm border border-border bg-muted px-1.5 py-0.5 text-xs font-mono font-semibold text-foreground"
                            : "text-xs font-mono text-muted-foreground"
                        }
                      >
                        {expiryText}
                      </span>
                    )}
                  </>
                );

                return (
                  <li key={certification.id} className="min-w-0">
                    {certification.credentialUrl ? (
                      <a
                        href={certification.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-24 flex-col justify-between gap-2 rounded-sm border border-border bg-background p-3 hover:border-primary"
                      >
                        {content}
                        <span className="text-xs font-mono text-primary">View credential</span>
                      </a>
                    ) : (
                      <div className="flex min-h-24 flex-col justify-between gap-2 rounded-sm border border-border bg-background p-3">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {awards.length > 0 && (
        <section className="space-y-3" aria-labelledby="portfolio-awards-heading">
          <h3
            id="portfolio-awards-heading"
            className="font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Awards and recognition
          </h3>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {awards.map((award) => (
              <li key={award.id} className="space-y-2 rounded-sm border border-border bg-card p-4">
                <p className="font-semibold text-foreground">
                  {award.placement ? `${award.placement} · ` : ""}
                  {award.title} · {award.year}
                </p>
                {award.context && (
                  <p className="text-sm leading-relaxed text-muted-foreground">{award.context}</p>
                )}
                {award.metrics?.filter(isVisibleMetric).map((metric, index) => (
                  <div key={`${award.id}-metric-${index}`} className="space-y-1">
                    <p className="text-sm text-foreground">{metric.text}</p>
                    <MetricBasisChip basis={metric.basis} />
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
