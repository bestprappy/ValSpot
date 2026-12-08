import type { ReactNode } from "react";

interface StyleSectionProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}

/** A titled block on the style page. The heading labels the region for screen readers. */
export function StyleSection({
  id,
  title,
  description,
  children,
}: StyleSectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="flex scroll-mt-24 flex-col gap-group"
    >
      <header className="flex flex-col gap-hairline">
        <h2 id={headingId} className="text-heading font-semibold">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-muted-foreground">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

interface StyleSubsectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** A smaller labelled group inside a StyleSection. */
export function StyleSubsection({
  title,
  description,
  children,
}: StyleSubsectionProps) {
  return (
    <div className="flex flex-col gap-base">
      <div className="flex flex-col gap-hairline">
        <h3 className="font-mono text-caption tracking-label text-subtle-foreground uppercase">
          {title}
        </h3>
        {description ? (
          <p className="text-body-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
