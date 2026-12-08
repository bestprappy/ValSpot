"use client";

import { Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DeleteLineupDialogProps {
  title: string;
  pending: boolean;
  error: string | null;
  onConfirm: () => void;
}

/** Delete button that asks first. The parent unmounts it once deleted. */
export function DeleteLineupDialog({
  title,
  pending,
  error,
  onConfirm,
}: DeleteLineupDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            size="lg"
            disabled={pending}
          />
        }
      >
        <Trash2Icon data-icon="inline-start" aria-hidden />
        Delete
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {title}?</DialogTitle>
          <DialogDescription>
            This removes the lineup from lineups.json and deletes its screenshot
            from public/lineups. It cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="text-body-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Keep it
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Deleting…" : "Delete lineup"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
