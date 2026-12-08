"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { MoveUpRightIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AbilityIcon } from "@/features/lineups/components/AbilityIcon";
import { LineupImage } from "@/features/lineups/components/LineupImage";
import { SideBadge } from "@/features/lineups/components/SideBadge";
import { SpotLineupPicker } from "@/features/lineups/components/SpotLineupPicker";
import { useMapStageContext } from "@/features/lineups/components/map-stage/MapStage";
import {
  getAbilityName,
  getAgentIconSrc,
  getAgentName,
} from "@/features/lineups/lib/catalog-media";
import { getLineupSide, type Lineup } from "@/features/lineups/types";

interface LineupCardProps {
  lineup: Lineup;
  /** Every lineup thrown from the same spot, including this one. */
  spotLineups?: readonly Lineup[];
  onSelect?: (id: string) => void;
  onClose: () => void;
}

/**
 * Screenshot and throw details for the selected dot. When several lineups
 * share the spot, chips switch between them.
 */
export function LineupCard({
  lineup,
  spotLineups = [],
  onSelect,
  onClose,
}: LineupCardProps) {
  const { origin, targetRef } = useMapStageContext();
  const agentName = getAgentName(lineup.agent);
  const abilityName = getAbilityName(lineup.agent, lineup.ability);
  const headingId = `lineup-${lineup.id}-title`;

  // Hand focus back to the dot that opened the card, so keyboard users
  // are not dropped at the top of the page when the card unmounts.
  const close = useCallback(() => {
    origin?.focus();
    onClose();
  }, [origin, onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // Escape inside the full-size screenshot closes only that dialog.
      if (
        event.target instanceof Element &&
        event.target.closest('[role="dialog"]')
      ) {
        return;
      }
      close();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [close]);

  return (
    <Card
      ref={targetRef}
      role="region"
      aria-labelledby={headingId}
      className="shadow-raised motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
    >
      <CardHeader>
        <div className="flex items-center gap-snug">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-middle">
            <Image
              src={getAgentIconSrc(lineup.agent)}
              alt=""
              fill
              sizes="4rem"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-tight">
            <div className="flex flex-wrap items-center gap-tight">
              <span title={abilityName} className="flex">
                <AbilityIcon
                  agent={lineup.agent}
                  ability={lineup.ability}
                  className="size-6 text-foreground"
                />
                <span className="sr-only">{abilityName}</span>
              </span>
              <CardTitle className="text-title font-semibold">
                <h2 id={headingId}>{lineup.title}</h2>
              </CardTitle>
              <SideBadge side={getLineupSide(lineup.category)} />
            </div>
            {/* Agent color for the agent, neutral for the throw. */}
            <ul
              aria-label="Lineup details"
              data-agent={lineup.agent}
              className="flex flex-wrap gap-hairline"
            >
              <li>
                <Badge className="h-6 bg-agent/15 text-agent">
                  {agentName}
                </Badge>
              </li>
              <li>
                <Badge className="h-6 bg-primary/15 text-primary-soft">
                  <MoveUpRightIcon data-icon="inline-start" aria-hidden />
                  {lineup.technique}
                </Badge>
              </li>
            </ul>
          </div>
        </div>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={close}
            aria-label="Close lineup"
            aria-keyshortcuts="Escape"
          >
            <XIcon />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-snug">
        {spotLineups.length > 1 && onSelect && (
          <SpotLineupPicker
            label={`${spotLineups.length} lineups from this spot`}
            lineups={spotLineups}
            selectedId={lineup.id}
            onSelect={(next) => onSelect(next.id)}
          />
        )}
        <LineupImage lineup={lineup} />
        {lineup.instructions && (
          <p className="text-body-sm text-muted-foreground">
            {lineup.instructions}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
