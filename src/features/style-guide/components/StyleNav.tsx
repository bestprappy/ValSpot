import type { SectionLink } from "@/features/style-guide/data";

interface StyleNavProps {
  links: SectionLink[];
}

/** In-page jump links for the style sandbox. */
export function StyleNav({ links }: StyleNavProps) {
  return (
    <nav
      aria-label="Style sections"
      className="-mx-base overflow-x-auto px-base"
    >
      <ul className="flex gap-hairline">
        {links.map((link) => (
          <li key={link.id}>
            <a
              href={`#${link.id}`}
              className="inline-flex h-8 items-center rounded-md px-snug text-body-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
