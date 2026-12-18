import { assetFiles } from "virtual:config/asset-manifest";
import { site } from "virtual:config/seo";
import type { HomeUseCase } from "@/data/home.schema";

type Props = {
  useCase: HomeUseCase;
  className?: string;
};

function Placeholder({ useCase, className }: Props) {
  return (
    <div className={`home-artifact home-artifact-type${className ? ` ${className}` : ""}`} aria-hidden="true">
      <span className="home-artifact-rule" />
      <span className="home-artifact-index">{useCase.industry}</span>
      <span className="home-artifact-name">{useCase.title}</span>
      <span className="home-artifact-id">{useCase.id}</span>
    </div>
  );
}

export function HomeArtifactFrame({ useCase, className = "" }: Props) {
  if (useCase.demo.kind !== "screenshot") {
    return <Placeholder useCase={useCase} className={className} />;
  }

  const base = (useCase.demo.image ?? useCase.demo.url.replace(/^\/images\//, "")).replace(/\.webp$/, "");
  const widths = site.images?.caseStudyWidths ?? [640, 1280];
  const variants = widths
    .map((width) => ({ width, file: `${base}-${width}.webp` }))
    .filter((variant) => assetFiles.includes(variant.file));
  const single = `${base}.webp`;
  const hasSingle = assetFiles.includes(single);

  if (variants.length === 0 && !hasSingle) {
    return <Placeholder useCase={useCase} className={className} />;
  }

  const largest = variants.length > 0 ? variants[variants.length - 1] : null;
  const src = largest ? `/images/${largest.file}` : `/images/${single}`;
  const srcSet = variants.length > 0
    ? variants.map((variant) => `/images/${variant.file} ${variant.width}w`).join(", ")
    : undefined;

  return (
    <figure className={`home-artifact home-browser-frame${className ? ` ${className}` : ""}`}>
      <div className="home-browser-toolbar" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="home-browser-address">jouledynamics.me/real-estate</span>
      </div>
      <img
        src={src}
        srcSet={srcSet}
        sizes="(max-width: 640px) 100vw, 640px"
        alt={useCase.demo.alt ?? useCase.demo.caption ?? useCase.demo.label}
        width={1200}
        height={900}
        loading="lazy"
      />
      <figcaption>{useCase.demo.caption ?? useCase.demo.label}</figcaption>
    </figure>
  );
}
