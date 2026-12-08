import {
  deleteLineup,
  saveLineup,
  updateLineup,
} from "@/features/lineups/server/lineup-store";

/*
 * Dev-only: the /add page creates, edits, and deletes lineups here, writing
 * into public/ and lineups.json. A deployed site cannot write to its own
 * files, so production returns 404.
 */

/** Blocks production and requests from other sites open in the browser. */
function rejectRequest(request: Request): Response | null {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return Response.json(
      { error: "Cross-site request blocked." },
      { status: 403 },
    );
  }
  return null;
}

async function readForm(request: Request): Promise<FormData | Response> {
  try {
    return await request.formData();
  } catch {
    return Response.json(
      { error: "Send the lineup as multipart form data." },
      { status: 400 },
    );
  }
}

/** Runs a store operation, turning unexpected errors into a 500. */
async function respond(
  label: string,
  run: () => Promise<
    | { ok: true; body: object; status: number }
    | { ok: false; status: number; error: string }
  >,
): Promise<Response> {
  try {
    const result = await run();
    return result.ok
      ? Response.json(result.body, { status: result.status })
      : Response.json({ error: result.error }, { status: result.status });
  } catch (error) {
    console.error(`[${label} /api/lineups] Failed:`, error);
    return Response.json(
      { error: "The server failed. Check the dev server log." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const rejected = rejectRequest(request);
  if (rejected) return rejected;
  const form = await readForm(request);
  if (form instanceof Response) return form;

  return respond("POST", async () => {
    const result = await saveLineup(form);
    return result.ok
      ? { ok: true, body: { lineup: result.lineup }, status: 201 }
      : result;
  });
}

export async function PATCH(request: Request) {
  const rejected = rejectRequest(request);
  if (rejected) return rejected;
  const form = await readForm(request);
  if (form instanceof Response) return form;

  return respond("PATCH", async () => {
    const result = await updateLineup(form);
    return result.ok
      ? { ok: true, body: { lineup: result.lineup }, status: 200 }
      : result;
  });
}

/** DELETE /api/lineups?id=<lineup id> */
export async function DELETE(request: Request) {
  const rejected = rejectRequest(request);
  if (rejected) return rejected;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json(
      { error: "Say which lineup to delete." },
      { status: 400 },
    );
  }

  return respond("DELETE", async () => {
    const result = await deleteLineup(id);
    return result.ok
      ? { ok: true, body: { id: result.id }, status: 200 }
      : result;
  });
}
