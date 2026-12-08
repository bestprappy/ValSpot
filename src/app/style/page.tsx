import type { Metadata } from "next";
import { InfoIcon, PlusIcon, TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AGENTS } from "@/features/lineups/catalog";
import { LINEUPS } from "@/features/lineups/data";
import { AgentDotSwatch } from "@/features/style-guide/components/AgentDotSwatch";
import { ColorSwatch } from "@/features/style-guide/components/ColorSwatch";
import { ElevationStack } from "@/features/style-guide/components/ElevationStack";
import { LineupCardPreview } from "@/features/style-guide/components/LineupCardPreview";
import { SideBadge } from "@/features/lineups/components/SideBadge";
import { SpacingBar } from "@/features/style-guide/components/SpacingBar";
import { StyleNav } from "@/features/style-guide/components/StyleNav";
import {
  StyleSection,
  StyleSubsection,
} from "@/features/style-guide/components/StyleSection";
import { TypeSpecimen } from "@/features/style-guide/components/TypeSpecimen";
import {
  colorGroups,
  elevationScale,
  lineupPreviews,
  mapOptions,
  sectionLinks,
  spacingScale,
  typeScale,
} from "@/features/style-guide/data";

// Temporary page for testing the design system. Delete this route and
// src/features/style-guide when it is no longer needed.
export const metadata: Metadata = {
  title: "Style sandbox",
  robots: { index: false, follow: false },
};

/** Only agents with at least one saved lineup get a swatch. */
const agentsWithLineups = AGENTS.filter((agent) =>
  LINEUPS.some((lineup) => lineup.agent === agent.slug),
);

export default function StylePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-section px-base py-section">
      <header className="flex flex-col gap-base">
        <div className="flex items-start justify-between gap-base">
          <div className="flex flex-col gap-tight">
            <p className="font-mono text-caption tracking-label text-primary-soft uppercase">
              Internal · temporary
            </p>
            <h1 className="text-display font-bold">Style sandbox</h1>
            <p className="max-w-2xl text-lead text-muted-foreground">
              Every token and core component in one place. Switch the theme to
              check both palettes.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <StyleNav links={sectionLinks} />
        <Separator />
      </header>

      <StyleSection
        id="colors"
        title="Colors"
        description="All values are OKLCH and live in src/app/globals.css. Use the token utilities (bg-surface, text-muted-foreground), never Tailwind's default palette. Every neutral is tinted purple."
      >
        {colorGroups.map((group) => (
          <StyleSubsection
            key={group.id}
            title={group.title}
            description={group.description}
          >
            <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-base">
              {group.tokens.map((token) => (
                <ColorSwatch key={token.name} token={token} />
              ))}
            </div>
          </StyleSubsection>
        ))}
      </StyleSection>

      <StyleSection
        id="agent-colors"
        title="Agent colors"
        description="Map dot colors for agents that have at least one lineup saved. Set data-agent on an element, then use bg-agent, text-agent or ring-agent inside it. Edit the values in the Agent colors block of globals.css."
      >
        {agentsWithLineups.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-tight">
            {agentsWithLineups.map((agent) => (
              <li key={agent.slug}>
                <AgentDotSwatch slug={agent.slug} name={agent.name} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            No lineups saved yet. Agents appear here once they have one.
          </p>
        )}
      </StyleSection>

      <StyleSection
        id="typography"
        title="Typography"
        description="Chakra Petch for headings, Barlow for body text, Geist Mono for data. Build hierarchy with size, weight and contrast together."
      >
        <div className="rounded-xl border bg-surface px-group shadow-surface">
          {typeScale.map((token) => (
            <TypeSpecimen key={token.name} token={token} />
          ))}
        </div>
        <StyleSubsection title="Contrast tiers">
          <div className="flex flex-col gap-hairline rounded-xl border bg-surface p-group shadow-surface">
            <p className="font-heading text-title font-semibold text-foreground">
              Foreground: headings and key labels
            </p>
            <p className="text-muted-foreground">
              Muted foreground: supporting body text
            </p>
            <p className="text-body-sm text-subtle-foreground">
              Subtle foreground: metadata, timestamps, hints
            </p>
          </div>
        </StyleSubsection>
      </StyleSection>

      <StyleSection
        id="spacing"
        title="Spacing"
        description="Rem-based and divisible by 4px. Inner gaps stay smaller than outer padding."
      >
        <div className="flex flex-col gap-snug rounded-xl border bg-surface p-group shadow-surface">
          {spacingScale.map((token) => (
            <SpacingBar key={token.name} token={token} />
          ))}
        </div>
      </StyleSection>

      <StyleSection
        id="elevation"
        title="Elevation"
        description="Depth comes from lighter layers plus a top-edge highlight and a soft lower shadow."
      >
        <ElevationStack layers={elevationScale} />
      </StyleSection>

      <StyleSection
        id="components"
        title="Components"
        description="shadcn/ui primitives (Base UI) styled through the tokens above."
      >
        <StyleSubsection title="Buttons">
          <div className="flex flex-wrap items-center gap-tight">
            <Button>
              <PlusIcon data-icon="inline-start" aria-hidden />
              Add lineup
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete</Button>
            <Button variant="link">Link</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-tight">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" variant="outline" aria-label="Add lineup">
              <PlusIcon aria-hidden />
            </Button>
          </div>
        </StyleSubsection>

        <StyleSubsection title="Badges">
          <div className="flex flex-wrap items-center gap-tight">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <SideBadge side="attack" />
            <SideBadge side="defense" />
            <Badge className="bg-success/15 text-success">Verified</Badge>
            <Badge className="bg-warning/15 text-warning">Outdated</Badge>
            <Badge className="bg-primary/20 text-primary-soft">Favorite</Badge>
            <Badge className="bg-info/15 text-info">New</Badge>
          </div>
        </StyleSubsection>

        <StyleSubsection title="Form controls">
          <Card className="max-w-xl shadow-surface">
            <CardHeader>
              <CardTitle className="font-heading text-title font-semibold">
                Add a lineup
              </CardTitle>
              <CardDescription>
                Sample form to check inputs, focus rings and spacing.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-group">
              <div className="grid gap-base sm:grid-cols-2">
                <div className="flex flex-col gap-tight">
                  <Label htmlFor="lineup-title">Title</Label>
                  <Input id="lineup-title" placeholder="B site default shock" />
                </div>
                <div className="flex flex-col gap-tight">
                  <Label id="lineup-map-label">Map</Label>
                  <Select items={mapOptions} defaultValue="ascent">
                    <SelectTrigger
                      className="w-full"
                      aria-labelledby="lineup-map-label"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mapOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-col gap-tight">
                <Label htmlFor="lineup-notes">Notes</Label>
                <Textarea
                  id="lineup-notes"
                  placeholder="Stand in the corner, aim at the antenna tip, jump-throw."
                />
              </div>
              <div className="flex flex-wrap items-center gap-group">
                <Label className="font-normal">
                  <Checkbox defaultChecked />
                  Works on both sides
                </Label>
                <Label className="font-normal">
                  <Switch />
                  Mark as favorite
                </Label>
              </div>
              <div className="flex justify-end gap-tight">
                <Button variant="ghost">Cancel</Button>
                <Button>Save lineup</Button>
              </div>
            </CardContent>
          </Card>
        </StyleSubsection>

        <StyleSubsection title="Tabs">
          <Tabs defaultValue="attack" className="max-w-xl">
            <TabsList>
              <TabsTrigger value="attack">Attack</TabsTrigger>
              <TabsTrigger value="defense">Defense</TabsTrigger>
              <TabsTrigger value="post-plant">Post-plant</TabsTrigger>
            </TabsList>
            <TabsContent
              value="attack"
              className="pt-base text-muted-foreground"
            >
              Lineups for taking space and clearing default plant spots.
            </TabsContent>
            <TabsContent
              value="defense"
              className="pt-base text-muted-foreground"
            >
              Lineups for delaying pushes and retaking sites.
            </TabsContent>
            <TabsContent
              value="post-plant"
              className="pt-base text-muted-foreground"
            >
              Lineups to stop the defuse from a safe position.
            </TabsContent>
          </Tabs>
        </StyleSubsection>

        <StyleSubsection title="Alerts">
          <div className="grid gap-base md:grid-cols-2">
            <Alert>
              <InfoIcon aria-hidden />
              <AlertTitle>Patch note</AlertTitle>
              <AlertDescription>
                Map changes can break lineups. Re-check after each patch.
              </AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <TriangleAlertIcon aria-hidden />
              <AlertTitle>Lineup outdated</AlertTitle>
              <AlertDescription>
                This spot no longer works after the latest map update.
              </AlertDescription>
            </Alert>
          </div>
        </StyleSubsection>

        <StyleSubsection title="Tooltip + loading">
          <div className="flex flex-wrap items-center gap-group">
            <Tooltip>
              <TooltipTrigger render={<Button variant="outline" />}>
                Hover or focus me
              </TooltipTrigger>
              <TooltipContent>Jump-throw from the corner</TooltipContent>
            </Tooltip>
            <div className="flex w-64 flex-col gap-tight" aria-hidden>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </StyleSubsection>
      </StyleSection>

      <StyleSection
        id="lineup-card"
        title="Lineup card"
        description="Prototype of the main widget. Hover a card to see the raised state."
      >
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-group">
          {lineupPreviews.map((lineup) => (
            <li key={lineup.id}>
              <LineupCardPreview lineup={lineup} />
            </li>
          ))}
        </ul>
      </StyleSection>
    </div>
  );
}
