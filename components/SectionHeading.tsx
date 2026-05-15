type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
  centered?: boolean;
};

export function SectionHeading({ eyebrow, title, children, centered = false }: SectionHeadingProps) {
  return (
    <div className={centered ? "mx-auto max-w-4xl text-center" : "max-w-4xl"}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="section-title">{title}</h2>
      {children ? <div className="section-copy mx-auto">{children}</div> : null}
    </div>
  );
}
