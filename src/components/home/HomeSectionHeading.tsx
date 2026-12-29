type Props = {
  number: number;
  label: string;
  heading: string;
  intro: string;
};

export function HomeSectionHeading({ number, label, heading, intro }: Props) {
  return (
    <header className="home-section-heading home-reveal">
      <p className="home-mono-label">
        <span className="text-primary">{`// ${String(number).padStart(2, "0")}`}</span>
        <span aria-hidden="true"> / </span>
        {label}
      </p>
      <h2 tabIndex={-1}>{heading}</h2>
      <p>{intro}</p>
    </header>
  );
}
