"use client";

import { useMutation } from "@tanstack/react-query";

import { parseLineup } from "@/features/lineups/lib/lineup-schema";
import type { Lineup } from "@/features/lineups/types";

const ENDPOINT = "/api/lineups";

function readError(body: unknown): string | null {
  return typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
    ? body.error
    : null;
}

/** Sends a request to the dev-only lineup endpoint and returns its JSON. */
async function request(
  action: string,
  url: string,
  init: RequestInit,
): Promise<unknown> {
  const response = await fetch(url, init);
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      readError(body) ?? `${action} failed (HTTP ${response.status}).`,
    );
  }
  return body;
}

function readLineup(body: unknown): Lineup {
  const lineup =
    typeof body === "object" && body !== null && "lineup" in body
      ? parseLineup(body.lineup)
      : null;
  if (!lineup?.ok) throw new Error("The server sent back an invalid lineup.");
  return lineup.lineup;
}

async function postLineup(form: FormData): Promise<Lineup> {
  return readLineup(
    await request("Saving", ENDPOINT, { method: "POST", body: form }),
  );
}

/** The form must carry the lineup's current "id". */
async function patchLineup(form: FormData): Promise<Lineup> {
  return readLineup(
    await request("Saving", ENDPOINT, { method: "PATCH", body: form }),
  );
}

async function removeLineup(id: string): Promise<string> {
  await request("Deleting", `${ENDPOINT}?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return id;
}

/** Creates a lineup from the /add form. */
export function useSaveLineup() {
  return useMutation({
    mutationFn: postLineup,
    onError: (error) => console.error("[useSaveLineup]", error),
  });
}

/** Saves changes to a lineup picked on the /add map. */
export function useUpdateLineup() {
  return useMutation({
    mutationFn: patchLineup,
    onError: (error) => console.error("[useUpdateLineup]", error),
  });
}

/** Deletes a lineup and its screenshot. */
export function useDeleteLineup() {
  return useMutation({
    mutationFn: removeLineup,
    onError: (error) => console.error("[useDeleteLineup]", error),
  });
}
