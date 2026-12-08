/**
 * Token catalog for the temporary /style sandbox.
 * Every entry mirrors a token defined in src/app/globals.css.
 */

export interface ColorToken {
  /** Tailwind color name, e.g. "primary" -> bg-primary, text-primary */
  name: string;
  /** Background utility that renders the swatch */
  swatchClass: string;
  /** Optional foreground utility used to preview text on the swatch */
  foregroundClass?: string;
  usage: string;
}

export interface ColorGroup {
  id: string;
  title: string;
  description: string;
  tokens: ColorToken[];
}

export interface TypeToken {
  name: string;
  className: string;
  size: string;
  lineHeight: string;
  sample: string;
  fontClass: "font-heading" | "font-sans" | "font-mono";
  weightClass: string;
}

export interface SpacingToken {
  name: string;
  value: string;
  px: number;
  /** Width utility for the bar (Tailwind can only see full class names) */
  widthClass: string;
  usage: string;
}

export interface ElevationToken {
  name: string;
  layerClass: string;
  shadowClass: string;
  usage: string;
}

export interface SectionLink {
  id: string;
  label: string;
}

export interface LineupPreview {
  id: string;
  agent: string;
  map: string;
  site: string;
  side: "attack" | "defense";
  ability: string;
  throwType: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export const sectionLinks: SectionLink[] = [
  { id: "colors", label: "Colors" },
  { id: "agent-colors", label: "Agent colors" },
  { id: "typography", label: "Typography" },
  { id: "spacing", label: "Spacing" },
  { id: "elevation", label: "Elevation" },
  { id: "components", label: "Components" },
  { id: "lineup-card", label: "Lineup card" },
];

export const colorGroups: ColorGroup[] = [
  {
    id: "layers",
    title: "Tonal layers",
    description:
      "Four cool grey steps on a black base. Elevated layers are lighter.",
    tokens: [
      { name: "base", swatchClass: "bg-base", usage: "Page background" },
      {
        name: "middle",
        swatchClass: "bg-middle",
        usage: "Recessed sections, muted fills",
      },
      {
        name: "surface",
        swatchClass: "bg-surface",
        usage: "Cards, panels",
      },
      {
        name: "raised",
        swatchClass: "bg-raised",
        usage: "Popovers, selected items",
      },
    ],
  },
  {
    id: "text",
    title: "Text tiers",
    description: "Contrast steps for hierarchy. Shown on the surface layer.",
    tokens: [
      {
        name: "foreground",
        swatchClass: "bg-foreground",
        usage: "Headings, key labels",
      },
      {
        name: "muted-foreground",
        swatchClass: "bg-muted-foreground",
        usage: "Body support text",
      },
      {
        name: "subtle-foreground",
        swatchClass: "bg-subtle-foreground",
        usage: "Metadata, hints",
      },
    ],
  },
  {
    id: "brand",
    title: "Brand + sides",
    description:
      "Neutral grey for actions and accents, plus attack/defense side colors.",
    tokens: [
      {
        name: "primary",
        swatchClass: "bg-primary",
        foregroundClass: "text-primary-foreground",
        usage: "Primary actions, focus ring",
      },
      {
        name: "primary-soft",
        swatchClass: "bg-primary-soft",
        usage: "Accent text, icons, links",
      },
      {
        name: "attack",
        swatchClass: "bg-attack",
        foregroundClass: "text-attack-foreground",
        usage: "Attack-side lineups",
      },
      {
        name: "defense",
        swatchClass: "bg-defense",
        foregroundClass: "text-defense-foreground",
        usage: "Defense-side lineups",
      },
    ],
  },
  {
    id: "semantic",
    title: "Semantic",
    description: "Feedback states only. Never use these for decoration.",
    tokens: [
      {
        name: "success",
        swatchClass: "bg-success",
        foregroundClass: "text-success-foreground",
        usage: "Saved, confirmed",
      },
      {
        name: "warning",
        swatchClass: "bg-warning",
        foregroundClass: "text-warning-foreground",
        usage: "Needs attention",
      },
      {
        name: "info",
        swatchClass: "bg-info",
        foregroundClass: "text-info-foreground",
        usage: "Tips, neutral notices",
      },
      {
        name: "destructive",
        swatchClass: "bg-destructive",
        foregroundClass: "text-destructive-foreground",
        usage: "Errors, delete",
      },
    ],
  },
];

export const typeScale: TypeToken[] = [
  {
    name: "hero",
    className: "text-hero",
    size: "3.5rem",
    lineHeight: "3.75rem",
    sample: "Every agent, every map",
    fontClass: "font-heading",
    weightClass: "font-bold",
  },
  {
    name: "display",
    className: "text-display",
    size: "2.25rem",
    lineHeight: "2.5rem",
    sample: "Ascent: B site retake",
    fontClass: "font-heading",
    weightClass: "font-bold",
  },
  {
    name: "heading",
    className: "text-heading",
    size: "1.5rem",
    lineHeight: "2rem",
    sample: "Sova recon darts",
    fontClass: "font-heading",
    weightClass: "font-semibold",
  },
  {
    name: "title",
    className: "text-title",
    size: "1.25rem",
    lineHeight: "1.75rem",
    sample: "Shock dart: generator default",
    fontClass: "font-heading",
    weightClass: "font-semibold",
  },
  {
    name: "lead",
    className: "text-lead",
    size: "1.125rem",
    lineHeight: "1.75rem",
    sample: "Stand in the corner by the boxes and aim at the antenna tip.",
    fontClass: "font-sans",
    weightClass: "font-normal",
  },
  {
    name: "body",
    className: "text-body",
    size: "1rem",
    lineHeight: "1.625rem",
    sample:
      "Jump-throw with two bounces. The dart lands on default plant and clears it before the spike goes down.",
    fontClass: "font-sans",
    weightClass: "font-normal",
  },
  {
    name: "body-sm",
    className: "text-body-sm",
    size: "0.875rem",
    lineHeight: "1.375rem",
    sample: "Works from both A main and A lobby.",
    fontClass: "font-sans",
    weightClass: "font-medium",
  },
  {
    name: "caption",
    className: "text-caption",
    size: "0.75rem",
    lineHeight: "1rem",
    sample: "UPDATED PATCH 11.02",
    fontClass: "font-mono",
    weightClass: "font-normal",
  },
];

export const spacingScale: SpacingToken[] = [
  {
    name: "hairline",
    value: "0.25rem",
    px: 4,
    widthClass: "w-hairline",
    usage: "Icon-to-label nudges",
  },
  {
    name: "tight",
    value: "0.5rem",
    px: 8,
    widthClass: "w-tight",
    usage: "Inside a tight group",
  },
  {
    name: "snug",
    value: "0.75rem",
    px: 12,
    widthClass: "w-snug",
    usage: "Control padding (vertical)",
  },
  {
    name: "base",
    value: "1rem",
    px: 16,
    widthClass: "w-base",
    usage: "Standard padding, related controls",
  },
  {
    name: "group",
    value: "1.5rem",
    px: 24,
    widthClass: "w-group",
    usage: "Between distinct groups",
  },
  {
    name: "block",
    value: "2rem",
    px: 32,
    widthClass: "w-block",
    usage: "Card and panel shells",
  },
  {
    name: "section",
    value: "3rem",
    px: 48,
    widthClass: "w-section",
    usage: "Between page sections",
  },
  {
    name: "page",
    value: "4rem",
    px: 64,
    widthClass: "w-page",
    usage: "Page top/bottom rhythm",
  },
];

export const elevationScale: ElevationToken[] = [
  {
    name: "base",
    layerClass: "bg-base",
    shadowClass: "shadow-none",
    usage: "Page",
  },
  {
    name: "middle",
    layerClass: "bg-middle",
    shadowClass: "shadow-none",
    usage: "Recessed section",
  },
  {
    name: "surface",
    layerClass: "bg-surface",
    shadowClass: "shadow-surface",
    usage: "Card",
  },
  {
    name: "raised",
    layerClass: "bg-raised",
    shadowClass: "shadow-raised",
    usage: "Selected / hover",
  },
];

export const mapOptions = [
  { value: "ascent", label: "Ascent" },
  { value: "bind", label: "Bind" },
  { value: "haven", label: "Haven" },
  { value: "lotus", label: "Lotus" },
  { value: "split", label: "Split" },
];

export const lineupPreviews: LineupPreview[] = [
  {
    id: "sova-ascent-b-shock",
    agent: "Sova",
    map: "Ascent",
    site: "B site",
    side: "attack",
    ability: "Shock Dart",
    throwType: "Jump throw, 2 bounces",
    difficulty: "Medium",
  },
  {
    id: "viper-bind-a-molly",
    agent: "Viper",
    map: "Bind",
    site: "A site",
    side: "defense",
    ability: "Snake Bite",
    throwType: "Standing throw",
    difficulty: "Easy",
  },
  {
    id: "brimstone-haven-c-molly",
    agent: "Brimstone",
    map: "Haven",
    site: "C site",
    side: "attack",
    ability: "Incendiary",
    throwType: "Map placement",
    difficulty: "Hard",
  },
];
