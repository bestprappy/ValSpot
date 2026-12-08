import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-base px-base py-page">
      <p className="font-mono text-caption tracking-label text-primary-soft uppercase">
        404
      </p>
      <h1 className="text-heading font-semibold">No lineup here</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist or was moved.
      </p>
      <Link href="/" className={buttonVariants({ variant: "outline" })}>
        Back to home
      </Link>
    </section>
  );
}
