import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData } from "@/data/home.schema";

type Props = {
  data: HomeData;
  number: number;
};

export function HomeProcess({ data, number }: Props) {
  const section = data.sections.howItWorks;

  return (
    <section id={section.id} className="home-section home-process">
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <div className="home-process-grid">
        {data.howItWorks.steps.map((step, index) => (
          <article key={step.n} className="home-process-step home-reveal">
            <p className="home-mono-label text-primary">{`// ${step.n}`}</p>
            <h3>{step.title}</h3>
            <p className="home-process-body">{step.body}</p>
            <dl>
              <div>
                <dt>{data.ui.youProvideHeading}</dt>
                <dd>{step.youProvide}</dd>
              </div>
              <div>
                <dt>{data.ui.youGetProcessHeading}</dt>
                <dd>{step.youGet}</dd>
              </div>
            </dl>
            {index === 0 && (
              <a className="home-text-link" href={data.nav.cta.target}>
                {data.nav.cta.label}
                <span aria-hidden="true"> ↘</span>
              </a>
            )}
          </article>
        ))}
      </div>
      <div className="home-engagement">
        <p className="home-mono-label">{data.ui.engagementHeading}</p>
        <div>
          {data.howItWorks.engagement.map((item) => (
            <article key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
