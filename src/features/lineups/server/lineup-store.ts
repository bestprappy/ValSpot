import {
  access,
  mkdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

import type {
  LineupImageExtension,
  LineupLocation,
} from "@/features/lineups/lib/lineup-media";
import {
  getLineupId,
  parseLineup,
  parseLineups,
  slugify,
} from "@/features/lineups/lib/lineup-schema";
import type { Lineup } from "@/features/lineups/types";

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "src", "features", "lineups", "lineups.json");
const LINEUPS_DIR = path.join(ROOT, "public", "lineups");
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

type Failure = { ok: false; status: number; error: string };

export type LineupResult = { ok: true; lineup: Lineup } | Failure;
export type DeleteLineupResult = { ok: true; id: string } | Failure;

interface UploadedImage {
  bytes: Uint8Array;
  extension: LineupImageExtension;
}

const fail = (status: number, error: string): Failure => ({
  ok: false,
  status,
  error,
});

const isErrno = (error: unknown, code: string) =>
  (error as NodeJS.ErrnoException | null)?.code === code;

/** Detects the image type from its first bytes; never trusts the file name. */
function sniffImage(bytes: Uint8Array): LineupImageExtension | null {
  const starts = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (starts(0xff, 0xd8, 0xff)) return "jpg";
  const ascii = (from: number, to: number) =>
    String.fromCharCode(...bytes.subarray(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

function field(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * Reads the "image" field. Returns null when no file was sent, so callers
 * decide whether a screenshot is required.
 */
async function readImage(
  form: FormData,
): Promise<UploadedImage | Failure | null> {
  const image = form.get("image");
  if (!(image instanceof File) || image.size === 0) return null;
  if (image.size > MAX_IMAGE_BYTES) {
    return fail(413, "Screenshot is larger than 20 MB. Export a smaller file.");
  }
  const bytes = new Uint8Array(await image.arrayBuffer());
  const extension = sniffImage(bytes);
  if (!extension) {
    return fail(415, "Screenshot must be a PNG, JPG, or WebP image.");
  }
  return { bytes, extension };
}

/** Builds a lineup from the /add form fields. */
function parseLineupForm(
  form: FormData,
  extension: LineupImageExtension,
  instructions?: string,
) {
  const title = field(form, "title");
  return parseLineup({
    map: field(form, "map"),
    agent: field(form, "agent"),
    category: field(form, "category"),
    slug: slugify(title),
    title,
    ability: field(form, "ability"),
    technique: field(form, "technique"),
    position: { x: Number(field(form, "x")), y: Number(field(form, "y")) },
    imageExtension: extension,
    instructions,
  });
}

/**
 * public/lineups/<map>/<agent>/<category>/<slug>.<ext>. Every segment comes
 * from a validated slug, so the result cannot leave public/lineups; checked
 * again here as a guard.
 */
function getImagePath(location: LineupLocation): string | null {
  const imagePath = path.join(
    LINEUPS_DIR,
    location.map,
    location.agent,
    location.category,
    `${location.slug}.${location.imageExtension ?? "png"}`,
  );
  return imagePath.startsWith(LINEUPS_DIR + path.sep) ? imagePath : null;
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readLineupsFile(): Promise<unknown[]> {
  try {
    const parsed: unknown = JSON.parse(await readFile(DATA_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (isErrno(error, "ENOENT")) return [];
    throw error;
  }
}

async function writeLineupsFile(entries: readonly unknown[]): Promise<void> {
  await writeFile(DATA_FILE, `${JSON.stringify(entries, null, 2)}\n`, "utf8");
}

/** Index of the raw entry with this id, plus the parsed lineup. */
function findEntry(
  entries: readonly unknown[],
  id: string,
): { index: number; lineup: Lineup } | null {
  for (const [index, entry] of entries.entries()) {
    const parsed = parseLineup(entry);
    if (parsed.ok && parsed.lineup.id === id) {
      return { index, lineup: parsed.lineup };
    }
  }
  return null;
}

const duplicateTitle = (lineup: Lineup) =>
  fail(
    409,
    `"${lineup.title}" already exists for this agent, map, and side. Pick another title.`,
  );

const duplicateFile = (lineup: Lineup) =>
  fail(
    409,
    `A screenshot named ${lineup.slug}.${lineup.imageExtension ?? "png"} already exists. Pick another title.`,
  );

/**
 * Saves a lineup from the /add form: writes the screenshot to
 * public/lineups/<map>/<agent>/<category>/<slug>.<ext> and appends the entry
 * to lineups.json. Never overwrites an existing screenshot or entry.
 */
export async function saveLineup(form: FormData): Promise<LineupResult> {
  const image = await readImage(form);
  if (!image) return fail(400, "Add a screenshot.");
  if (!("bytes" in image)) return image;

  const parsed = parseLineupForm(form, image.extension);
  if (!parsed.ok) return fail(400, parsed.error);
  const { lineup } = parsed;

  const imagePath = getImagePath(lineup);
  if (!imagePath) return fail(400, "Invalid lineup path.");

  const entries = await readLineupsFile();
  const id = getLineupId(lineup);
  if (parseLineups(entries, DATA_FILE).some((saved) => saved.id === id)) {
    return duplicateTitle(lineup);
  }

  await mkdir(path.dirname(imagePath), { recursive: true });
  try {
    await writeFile(imagePath, image.bytes, { flag: "wx" });
  } catch (error) {
    if (isErrno(error, "EEXIST")) return duplicateFile(lineup);
    throw error;
  }

  try {
    await writeLineupsFile([...entries, lineup]);
  } catch (error) {
    await unlink(imagePath).catch(() => undefined);
    throw error;
  }

  return { ok: true, lineup };
}

/**
 * Updates a saved lineup in place. The form carries the lineup's current
 * "id"; a new screenshot is optional. If the map, agent, side, or title
 * changed, the screenshot moves to its new path. Fields the form does not
 * edit (instructions) are kept.
 */
export async function updateLineup(form: FormData): Promise<LineupResult> {
  const entries = await readLineupsFile();
  const found = findEntry(entries, field(form, "id"));
  if (!found) {
    return fail(404, "This lineup no longer exists. Reload the page.");
  }
  const { index, lineup: original } = found;

  const image = await readImage(form);
  if (image && !("bytes" in image)) return image;

  const parsed = parseLineupForm(
    form,
    image?.extension ?? original.imageExtension ?? "png",
    original.instructions,
  );
  if (!parsed.ok) return fail(400, parsed.error);
  const { lineup } = parsed;

  if (
    lineup.id !== original.id &&
    entries.some((entry, at) => {
      const other = parseLineup(entry);
      return at !== index && other.ok && other.lineup.id === lineup.id;
    })
  ) {
    return duplicateTitle(lineup);
  }

  const oldPath = getImagePath(original);
  const newPath = getImagePath(lineup);
  if (!oldPath || !newPath) return fail(400, "Invalid lineup path.");
  const moved = oldPath !== newPath;
  if (moved && (await exists(newPath))) return duplicateFile(lineup);

  // Change the screenshot first, keeping a way to undo it if the JSON write
  // fails, so the entry and its file never point at different places.
  let undo: () => Promise<unknown> = async () => undefined;
  let removeOld = false;
  await mkdir(path.dirname(newPath), { recursive: true });

  if (image && moved) {
    try {
      await writeFile(newPath, image.bytes, { flag: "wx" });
    } catch (error) {
      if (isErrno(error, "EEXIST")) return duplicateFile(lineup);
      throw error;
    }
    undo = () => unlink(newPath);
    removeOld = true;
  } else if (image) {
    const backup = await readFile(oldPath).catch((error: unknown) => {
      if (isErrno(error, "ENOENT")) return null;
      throw error;
    });
    await writeFile(newPath, image.bytes);
    undo = () => (backup ? writeFile(oldPath, backup) : unlink(newPath));
  } else if (moved) {
    try {
      await rename(oldPath, newPath);
    } catch (error) {
      if (isErrno(error, "ENOENT")) {
        return fail(
          400,
          "The saved screenshot is missing, so it cannot be moved. Add a new one.",
        );
      }
      throw error;
    }
    undo = () => rename(newPath, oldPath);
  }

  try {
    await writeLineupsFile(
      entries.map((entry, at) => (at === index ? lineup : entry)),
    );
  } catch (error) {
    await undo().catch((undoError: unknown) =>
      console.error(
        "[updateLineup] Undoing the screenshot change failed:",
        undoError,
      ),
    );
    throw error;
  }

  if (removeOld) {
    await unlink(oldPath).catch((error: unknown) => {
      if (!isErrno(error, "ENOENT")) {
        console.error(`[updateLineup] Could not remove ${oldPath}:`, error);
      }
    });
  }

  return { ok: true, lineup };
}

/** Removes a lineup's entry from lineups.json, then its screenshot. */
export async function deleteLineup(id: string): Promise<DeleteLineupResult> {
  const entries = await readLineupsFile();
  const found = findEntry(entries, id);
  if (!found)
    return fail(404, "This lineup no longer exists. Reload the page.");

  const imagePath = getImagePath(found.lineup);
  await writeLineupsFile(entries.filter((_, at) => at !== found.index));

  if (imagePath) {
    await unlink(imagePath).catch((error: unknown) => {
      if (!isErrno(error, "ENOENT")) {
        console.error(`[deleteLineup] Could not remove ${imagePath}:`, error);
      }
    });
  }

  return { ok: true, id };
}
