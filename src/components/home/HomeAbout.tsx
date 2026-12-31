import { useState } from "react";
import { Link } from "react-router-dom";
import { assetFiles } from "virtual:config/asset-manifest";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData } from "@/data/home.schema";

type Props = {
  data: HomeData;
  number: number;
};

function isCurrent(expires?: string): boolean {
  return !expires || new Date(`${expires}T23:59:59`) >= new Date();
}


export function HomeAbout({ data, number }: Props) {
  const photoPath = data.about.photo.src.replace(/^\/images\//, "");
  const [photoAvailable, setPhotoAvailable] = useState(assetFiles.includes(photoPath));
  const section = data.sections.about;
  const credentials = data.about.credentials.filter((item) => isCurrent(item.expires));

  return (
    <section id={section.id} className="home-section home-about">
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <div className="home-about-grid">
        <div className="home-profile-image home-reveal">
          {photoAvailable ? (
            <img
              src={data.about.photo.src}
              alt={data.about.photo.alt}
              width={480}
              height={600}
              loading="lazy"
              onError={() => setPhotoAvailable(false)}
            />
          ) : (
            <div
              role="img"
              aria-label={data.ui.profileImageLabel}
              className="home-monogram"
              data-testid="profile-monogram"
            >
              {data.ui.profileImageFallback}
            </div>
          )}
        </div>
        <div className="home-about-copy home-reveal">
          <h3>{data.about.headline}</h3>
          {data.about.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <div className="home-credential-block">
            <p className="home-mono-label">{data.ui.credentialHeading}</p>
            <ul>
              {credentials.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  {item.basis && item.basis !== "documented" && (
                    <span className="home-basis-chip">
                      {`${data.ui.basisLabels[item.basis]}${item.source ? ` · ${item.source}` : ""}`}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="home-language-block">
            <p className="home-mono-label">{data.ui.languagesHeading}</p>
            <ul>
              {data.about.languages.map((language) => (
                <li key={language.name}>{`${language.name} · ${language.level}`}</li>
              ))}
            </ul>
          </div>
          <Link className="home-text-link" to={data.about.portfolioLink.href}>
            {data.about.portfolioLink.label}
            <span aria-hidden="true"> ↗</span>
          </Link>
        </div>
      </div>
      <figure className="home-stock-photo home-reveal">
        <img
          src={data.placeholders?.sections.engineer?.src}
          alt={data.placeholders?.sections.engineer?.alt ?? "Photograph"}
          width={1200}
          height={514}
          loading="lazy"
        />
        <figcaption>Stock photo, placeholder</figcaption>
      </figure>
    </section>
  );
}
