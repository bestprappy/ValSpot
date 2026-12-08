"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

interface RouteErrorProps {
  error: unknown;
  retry: () => void;
}

export default function RouteError({ error, retry }: RouteErrorProps) {
  useEffect(() => {
    console.error("[RouteError] Unhandled error while rendering route", error);
  }, [error]);

  return (
    <section
      role="alert"
      className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-base px-base py-page"
    >
      <h1 className="text-heading font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">
        This page failed to load. Try again, and if it keeps happening, reload
        the site.
      </p>
      <Button onClick={() => retry()}>Try again</Button>
    </section>
  );
}
