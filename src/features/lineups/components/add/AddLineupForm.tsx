"use client";

import {
  useCallback,
  useId,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { useAtom, useAtomValue } from "jotai";
import Link from "next/link";
import {
  PlusIcon,
  ShieldIcon,
  SwordIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react";

import { SidebarBrand } from "@/components/layout/SidebarBrand";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AGENTS,
  type AgentSlug,
  type LineupCategory,
} from "@/features/lineups/catalog";
import { AbilityIcon } from "@/features/lineups/components/AbilityIcon";
import { DeleteLineupDialog } from "@/features/lineups/components/add/DeleteLineupDialog";
import { MapTileGroup } from "@/features/lineups/components/MapTileGroup";
import { PlacementLayer } from "@/features/lineups/components/add/PlacementLayer";
import { ScreenshotDrop } from "@/features/lineups/components/add/ScreenshotDrop";
import { SpotSnapHint } from "@/features/lineups/components/add/SpotSnapHint";
import {
  MapStage,
  MapStageAside,
  MapStageConnector,
  MapStageMinimap,
  useMapStageContext,
} from "@/features/lineups/components/map-stage/MapStage";
import { SidebarSection } from "@/features/lineups/components/sidebar/SidebarSection";
import { LINEUPS } from "@/features/lineups/data";
import {
  useDeleteLineup,
  useSaveLineup,
  useUpdateLineup,
} from "@/features/lineups/hooks/useLineupMutations";
import {
  findAbility,
  getAbilityName,
  getAgentAbilities,
  getAgentIconSrc,
  getAgentName,
  getMapMinimapSrc,
  getMapName,
} from "@/features/lineups/lib/catalog-media";
import { getLineupImageSrc } from "@/features/lineups/lib/lineup-media";
import {
  agentAtom,
  mapAtom,
  sideAtom,
} from "@/features/lineups/state/lineup-atoms";
import { LINEUP_TEXT_MAX, slugify } from "@/features/lineups/lib/lineup-schema";
import type { Lineup, MapPoint } from "@/features/lineups/types";

/** Same side colors as the sidebar toggle; setups get the warning amber. */
const categories = [
  {
    value: "attack",
    label: "Attack",
    Icon: SwordIcon,
    pressedClassName:
      "data-pressed:border-attack/50 data-pressed:bg-attack/15 data-pressed:text-attack",
  },
  {
    value: "defense",
    label: "Defense",
    Icon: ShieldIcon,
    pressedClassName:
      "data-pressed:border-defense/50 data-pressed:bg-defense/15 data-pressed:text-defense",
  },
  {
    value: "setup",
    label: "Setup",
    Icon: WrenchIcon,
    pressedClassName:
      "data-pressed:border-warning/50 data-pressed:bg-warning/15 data-pressed:text-warning",
  },
] as const satisfies readonly {
  value: LineupCategory;
  label: string;
  Icon: typeof SwordIcon;
  pressedClassName: string;
}[];

const TECHNIQUES = [
  "Normal throw",
  "Jump throw",
  "Run throw",
  "Crouch throw",
  "Run + jump throw",
];

const agentItems = AGENTS.map((agent) => ({
  value: agent.slug,
  label: agent.name,
}));

interface Notice {
  message: string;
  /** Show a link to the home page (not after a delete). */
  link: boolean;
}

/**
 * Dev-only form for adding a lineup. The right side is a draft of the lineup
 * card, so adding one looks like the result on the home page. Clicking a
 * saved dot on the map loads that lineup to edit or delete it.
 */
export function AddLineupForm() {
  const ids = { technique: useId(), title: useId() };
  // The map is shared with the home page, so /add opens on the map you were
  // browsing and going back shows the one you added to. Side and agent only
  // start from the home filters.
  const [map, setMap] = useAtom(mapAtom);
  const homeSide = useAtomValue(sideAtom);
  const homeAgent = useAtomValue(agentAtom);
  const [category, setCategory] = useState<LineupCategory>(homeSide);
  const [agent, setAgent] = useState<AgentSlug | null>(homeAgent);
  const [ability, setAbility] = useState("");
  const [technique, setTechnique] = useState("");
  const [title, setTitle] = useState("");
  const [spot, setSpot] = useState<MapPoint | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  // Saved lineups, kept in sync with what this page creates, edits, and
  // deletes, so the map updates without waiting for a reload.
  const [lineups, setLineups] = useState<readonly Lineup[]>(LINEUPS);
  // The saved lineup loaded into the form, or null when adding a new one.
  const [editing, setEditing] = useState<Lineup | null>(null);
  // Show only the picked agent's saved dots, so other agents' lineups don't
  // crowd the map. Has no effect until an agent is picked.
  const [onlyAgent, setOnlyAgent] = useState(true);
  const save = useSaveLineup();
  const update = useUpdateLineup();
  const remove = useDeleteLineup();
  const busy = save.isPending || update.isPending || remove.isPending;
  const formError = (save.error ?? update.error)?.message ?? null;

  // The lineup being edited is drawn as the active spot, not a saved dot.
  const savedOnMap = useMemo(
    () =>
      lineups.filter(
        (lineup) =>
          lineup.map === map &&
          lineup.id !== editing?.id &&
          (!onlyAgent || !agent || lineup.agent === agent),
      ),
    [lineups, map, editing, onlyAgent, agent],
  );
  const abilityItems = useMemo(
    () =>
      agent
        ? getAgentAbilities(agent).map(({ slug, name }) => ({
            value: slug,
            label: name,
          }))
        : [],
    [agent],
  );

  const slug = slugify(title);
  const missing = [
    !spot && "the spot on the map",
    !agent && "an agent",
    !ability && "the ability",
    !technique.trim() && "how to throw it",
    !slug && "a title",
    // When editing, the saved screenshot is kept unless replaced.
    !image && !editing && "the screenshot",
  ].filter((item): item is string => Boolean(item));

  const handleImageChange = useCallback((file: File | null) => {
    if (file) setImage(file);
  }, []);

  // reset is stable across renders, unlike the mutation objects themselves.
  const { reset: resetSave } = save;
  const { reset: resetUpdate } = update;
  const { reset: resetRemove } = remove;
  const resetMutations = useCallback(() => {
    resetSave();
    resetUpdate();
    resetRemove();
  }, [resetSave, resetUpdate, resetRemove]);

  /** Back to adding a new lineup; keeps map, side, agent, ability, technique. */
  const clearDraft = () => {
    setEditing(null);
    setTitle("");
    setSpot(null);
    setImage(null);
  };

  const handlePickSaved = useCallback(
    (lineup: Lineup) => {
      resetMutations();
      setNotice(null);
      setEditing(lineup);
      setMap(lineup.map);
      setCategory(lineup.category);
      setAgent(lineup.agent);
      setAbility(lineup.ability);
      setTechnique(lineup.technique);
      setTitle(lineup.title);
      setSpot(lineup.position);
      setImage(null);
    },
    [resetMutations, setMap],
  );

  /**
   * A click on an empty part of the map. While editing, that starts a new
   * lineup there (keeping map, side, agent, ability, and technique) instead
   * of moving the edited one: moving is done by dragging its dot.
   */
  const handlePlace = (point: MapPoint) => {
    if (editing) {
      resetMutations();
      setNotice(null);
      setEditing(null);
      setTitle("");
      setImage(null);
    }
    setSpot(point);
  };

  const handleCancelEdit = () => {
    resetMutations();
    clearDraft();
  };

  /**
   * Starts a new lineup at the spot being edited, so both share one exact
   * position and merge into one marker. Keeps map, side, agent, ability,
   * and technique; the title and screenshot start empty.
   */
  const handleAddFromSpot = () => {
    resetMutations();
    setNotice(null);
    setEditing(null);
    setTitle("");
    setImage(null);
  };

  const handleDelete = () => {
    if (!editing) return;
    const { id, title: deletedTitle } = editing;
    remove.mutate(id, {
      onSuccess: () => {
        setLineups((current) => current.filter((item) => item.id !== id));
        setNotice({ message: `Deleted ${deletedTitle}.`, link: false });
        clearDraft();
      },
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missing.length > 0 || !spot || !agent) return;

    const form = new FormData();
    form.set("map", map);
    form.set("agent", agent);
    form.set("category", category);
    form.set("ability", ability);
    form.set("technique", technique);
    form.set("title", title);
    form.set("x", String(spot.x));
    form.set("y", String(spot.y));
    if (image) form.set("image", image);
    resetMutations();
    setNotice(null);

    if (editing) {
      form.set("id", editing.id);
      const editedId = editing.id;
      update.mutate(form, {
        onSuccess: (lineup) => {
          setLineups((current) =>
            current.map((item) => (item.id === editedId ? lineup : item)),
          );
          setNotice({
            message: `Saved changes to ${lineup.title}.`,
            link: true,
          });
          clearDraft();
        },
      });
      return;
    }

    save.mutate(form, {
      onSuccess: (lineup) => {
        setLineups((current) => [...current, lineup]);
        setNotice({ message: `Saved ${lineup.title}.`, link: true });
        // Keep map, side, agent, ability, and technique for the next one.
        clearDraft();
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="add-lineup grid w-full flex-1 gap-group px-base py-group lg:h-dvh lg:flex-none lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]"
    >
      <aside
        aria-label="Lineup details"
        className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-surface shadow-surface lg:h-full"
      >
        <SidebarBrand />
        <ScrollArea
          className="lg:min-h-0 lg:flex-1"
          viewportClassName="scroll-fade-y"
        >
          <div className="flex min-h-full flex-col gap-group px-group pb-group">
            <div className="flex flex-col gap-hairline">
              <div className="flex items-center justify-between gap-tight">
                <h1 className="text-heading font-bold">
                  {editing ? "Edit lineup" : "Add a lineup"}
                </h1>
                {editing && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelEdit}
                    disabled={busy}
                  >
                    Cancel
                  </Button>
                )}
              </div>
              <p className="text-body-sm text-muted-foreground">
                {editing
                  ? `Editing ${editing.title}. Changing the map, side, agent, or title also moves its screenshot.`
                  : "Click the map where you stand, then fill in the rest. Click a saved dot to edit or delete it, or to add another lineup from its spot."}
              </p>
            </div>

            <SidebarSection label="Map">
              <MapTileGroup
                value={map}
                onValueChange={(next) => {
                  setMap(next);
                  setSpot(null);
                }}
              />
            </SidebarSection>

            <SidebarSection
              label="Spot"
              action={
                spot && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setSpot(null)}
                  >
                    <XIcon data-icon="inline-start" aria-hidden />
                    Clear
                  </Button>
                )
              }
            >
              <p className="text-body-sm text-muted-foreground">
                {spot
                  ? editing
                    ? `${spot.x}% across, ${spot.y}% down. Drag the dot or use the arrow keys to move it. Clicking elsewhere on the map starts a new lineup.`
                    : `${spot.x}% across, ${spot.y}% down. Drag the dot or use the arrow keys to move it, or click somewhere else.`
                  : "Click the map where you stand."}
              </p>
              {editing && spot && (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={handleAddFromSpot}
                  disabled={busy}
                  className="self-start"
                >
                  <PlusIcon data-icon="inline-start" aria-hidden />
                  Add another lineup from this spot
                </Button>
              )}
              {spot && (
                <SpotSnapHint
                  spot={spot}
                  savedLineups={savedOnMap}
                  agent={agent}
                  editing={editing !== null}
                  onSnap={setSpot}
                  onEdit={handlePickSaved}
                />
              )}
            </SidebarSection>

            <SidebarSection label="Side">
              <ToggleGroup
                aria-label="Side"
                variant="outline"
                value={[category]}
                onValueChange={([next]) => {
                  const match = categories.find((item) => item.value === next);
                  if (match) setCategory(match.value);
                }}
                className="grid w-full grid-cols-3"
              >
                {categories.map(({ value, label, Icon, pressedClassName }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className={`h-9 ${pressedClassName}`}
                  >
                    <Icon data-icon="inline-start" aria-hidden />
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </SidebarSection>

            <SidebarSection label="Agent">
              <Select
                items={agentItems}
                value={agent}
                onValueChange={(next) => {
                  const nextAgent =
                    AGENTS.find((item) => item.slug === next)?.slug ?? null;
                  setAgent(nextAgent);
                  // Abilities belong to one agent; keep it only if it still fits.
                  if (!nextAgent || !findAbility(nextAgent, ability)) {
                    setAbility("");
                  }
                }}
              >
                <SelectTrigger aria-label="Agent" className="h-9 w-full">
                  <SelectValue placeholder="Pick an agent" />
                </SelectTrigger>
                <SelectContent>
                  {AGENTS.map(({ slug, name }) => (
                    <SelectItem key={slug} value={slug}>
                      <Image
                        src={getAgentIconSrc(slug)}
                        alt=""
                        width={20}
                        height={20}
                        className="size-5 rounded-sm bg-middle object-cover"
                      />
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label className="text-body-sm leading-snug font-normal text-muted-foreground">
                <Switch
                  size="sm"
                  checked={onlyAgent}
                  onCheckedChange={setOnlyAgent}
                />
                {agent
                  ? `Only show ${getAgentName(agent)}'s lineups on the map`
                  : "Only show the picked agent's lineups on the map"}
              </Label>
            </SidebarSection>

            <SidebarSection label="Ability">
              <Select
                items={abilityItems}
                value={ability || null}
                onValueChange={(next) =>
                  setAbility(
                    abilityItems.find((item) => item.value === next)?.value ??
                      "",
                  )
                }
                disabled={!agent}
              >
                <SelectTrigger
                  aria-label="Ability"
                  data-agent={agent ?? undefined}
                  className="h-9 w-full"
                >
                  <SelectValue
                    placeholder={
                      agent ? "Pick an ability" : "Pick an agent first"
                    }
                  >
                    {(value: string | null) =>
                      agent && value ? (
                        <>
                          <AbilityIcon
                            agent={agent}
                            ability={value}
                            className="size-5 text-agent"
                          />
                          {getAbilityName(agent, value)}
                        </>
                      ) : agent ? (
                        "Pick an ability"
                      ) : (
                        "Pick an agent first"
                      )
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {agent &&
                    abilityItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value} data-agent={agent}>
                        <AbilityIcon
                          agent={agent}
                          ability={value}
                          className="size-5 text-agent"
                        />
                        {label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </SidebarSection>

            <div className="flex flex-col gap-tight">
              <Label htmlFor={ids.technique}>How to throw</Label>
              <Input
                id={ids.technique}
                value={technique}
                maxLength={LINEUP_TEXT_MAX}
                onChange={(event) => setTechnique(event.target.value)}
                placeholder="Jump throw"
                list={`${ids.technique}-options`}
                className="h-9"
              />
              <datalist id={`${ids.technique}-options`}>
                {TECHNIQUES.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div className="flex flex-col gap-tight">
              <Label htmlFor={ids.title}>Title</Label>
              <Input
                id={ids.title}
                value={title}
                maxLength={LINEUP_TEXT_MAX}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="C cubby 2"
                className="h-9"
              />
              <p className="text-caption break-all text-subtle-foreground">
                {slug && agent
                  ? `Saves to public/lineups/${map}/${agent}/${category}/${slug}.png`
                  : "The title also names the screenshot file."}
              </p>
            </div>

            <div className="mt-auto flex flex-col gap-snug">
              {formError && (
                <p role="alert" className="text-body-sm text-destructive">
                  {formError}
                </p>
              )}
              {notice && !busy && (
                <p role="status" className="text-body-sm text-success">
                  {notice.message}{" "}
                  {notice.link && (
                    <Link href="/" className="underline underline-offset-4">
                      View it on the map
                    </Link>
                  )}
                </p>
              )}
              {missing.length > 0 && (
                <p className="text-body-sm text-muted-foreground">
                  Still needed: {missing.join(", ")}.
                </p>
              )}
              <div className="flex gap-tight">
                {editing && (
                  <DeleteLineupDialog
                    title={editing.title}
                    pending={remove.isPending}
                    error={remove.error?.message ?? null}
                    onConfirm={handleDelete}
                  />
                )}
                <Button
                  type="submit"
                  size="lg"
                  className="flex-1"
                  disabled={missing.length > 0 || busy}
                >
                  {save.isPending || update.isPending
                    ? "Saving…"
                    : editing
                      ? "Save changes"
                      : "Save lineup"}
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>

      <section
        aria-label={`${getMapName(map)} minimap`}
        className="flex min-w-0 flex-col lg:h-full"
      >
        <MapStage focused>
          <MapStageMinimap
            src={getMapMinimapSrc(map)}
            alt={`${getMapName(map)} minimap`}
          >
            <PlacementLayer
              spot={spot}
              agent={agent}
              savedLineups={savedOnMap}
              onPlace={handlePlace}
              onMove={setSpot}
              onPickSaved={handlePickSaved}
            />
          </MapStageMinimap>

          <MapStageAside>
            <DraftCard
              agent={agent}
              title={title}
              ability={ability}
              technique={technique}
            >
              <ScreenshotDrop
                file={image}
                onFileChange={handleImageChange}
                currentSrc={editing ? getLineupImageSrc(editing) : null}
              />
            </DraftCard>
          </MapStageAside>

          {spot && (
            <MapStageConnector drawKey="draft" className="text-primary-soft" />
          )}
        </MapStage>
      </section>
    </form>
  );
}

interface DraftCardProps {
  agent: AgentSlug | null;
  title: string;
  ability: string;
  technique: string;
  children: ReactNode;
}

/** Live preview of the lineup card; the connector points at it. */
function DraftCard({
  agent,
  title,
  ability,
  technique,
  children,
}: DraftCardProps) {
  const details = [
    agent && getAgentName(agent),
    agent && ability && getAbilityName(agent, ability),
    technique.trim(),
  ].filter(Boolean);

  return (
    <DraftCardShell>
      <CardHeader>
        <div className="flex items-center gap-snug">
          {agent ? (
            <Image
              src={getAgentIconSrc(agent)}
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-xl bg-middle object-cover"
            />
          ) : (
            <span className="size-10 shrink-0 rounded-xl border border-dashed border-border" />
          )}
          <div className="min-w-0">
            <CardTitle className="text-title font-semibold">
              {title.trim() || (
                <span className="text-subtle-foreground">Untitled lineup</span>
              )}
            </CardTitle>
            <p
              data-agent={agent ?? undefined}
              className="flex items-center gap-hairline text-body-sm text-muted-foreground"
            >
              {agent && ability && (
                <AbilityIcon
                  agent={agent}
                  ability={ability}
                  className="size-4 text-agent"
                />
              )}
              <span className="truncate">
                {details.join(", ") || "Agent and ability"}
              </span>
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </DraftCardShell>
  );
}

function DraftCardShell({ children }: { children: ReactNode }) {
  const { targetRef } = useMapStageContext();
  return (
    <Card ref={targetRef} className="shadow-raised">
      {children}
    </Card>
  );
}
