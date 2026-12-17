import { useState } from "react";
import { Layers } from "lucide-react";
import type {
  ProfessionalLanguage,
  SkillCategoryGroup,
  SkillEvidence,
} from "@/types/data";

interface SkillsEvidenceSectionProps {
  groups: SkillCategoryGroup[];
  getEvidence: (skill: string) => SkillEvidence | undefined;
  languages: ProfessionalLanguage[];
}

export function SkillsEvidenceSection({
  groups,
  getEvidence,
  languages,
}: SkillsEvidenceSectionProps) {
  const [openSkill, setOpenSkill] = useState<string | null>(null);

  if (groups.length === 0 && languages.length === 0) return null;

  return (
    <section id="skills" className="scroll-mt-24 space-y-8 border-t border-border pt-8">
      <header className="space-y-1">
        <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          // TECHNICAL FOCUS
        </p>
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          <Layers className="size-6 text-primary" />
          <span>Where I do my best work</span>
        </h2>
      </header>

      {groups.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <section
              key={group.category}
              className="min-w-0 space-y-3 rounded-sm border border-border bg-card p-5"
              aria-label={group.category}
            >
              <h3 className="border-b border-border pb-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                {group.category}
              </h3>
              <ul className="space-y-2">
                {group.skills.map((skill) => {
                  const evidence = getEvidence(skill);
                  if (!evidence) return null;
                  const isOpen = openSkill === evidence.id;
                  const evidenceId = `skill-evidence-${evidence.id}`;

                  return (
                    <li key={`${group.category}-${skill}`} className="min-w-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={evidenceId}
                        onClick={() => setOpenSkill(isOpen ? null : evidence.id)}
                        className="min-h-11 w-full break-words rounded-sm border border-border bg-background px-3 py-2 text-left text-sm text-foreground [overflow-wrap:anywhere]"
                      >
                        {skill}
                        <span className="sr-only">. Where I used {skill}</span>
                      </button>
                      {isOpen && (
                        <div
                          id={evidenceId}
                          className="mt-2 break-words border-l-2 border-primary/60 pl-3 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]"
                        >
                          {evidence.proof}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {languages.length > 0 && (
        <section className="space-y-3" aria-labelledby="portfolio-languages-heading">
          <h3
            id="portfolio-languages-heading"
            className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Languages
          </h3>
          <ul className="flex flex-wrap gap-3">
            {languages.map((language) => (
              <li
                key={language.name}
                className="rounded-sm border border-border bg-card px-3 py-2 text-sm text-foreground"
              >
                <span className="font-semibold">{language.name}</span>
                <span className="text-muted-foreground"> · {language.level}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
