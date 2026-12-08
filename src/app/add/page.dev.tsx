import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AddLineupForm } from "@/features/lineups/components/add/AddLineupForm";

export const metadata: Metadata = {
  title: "Add a lineup",
  robots: { index: false },
};

/**
 * Dev-only: saving writes into public/ and src/, which a deployed site
 * cannot do. Run `npm run dev` locally, add lineups, then commit.
 */
export default function AddLineupPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <AddLineupForm />;
}
