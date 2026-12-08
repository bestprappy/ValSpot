import { MousePointerClickIcon } from "lucide-react";

interface StageHintProps {
  title: string;
  description: string;
}

/**
 * Placeholder in the card slot. The dashed outline matches the connector,
 * so the empty slot already reads as "a card goes here".
 */
export function StageHint({ title, description }: StageHintProps) {
  return (
    <div className="flex flex-col items-center gap-tight rounded-2xl border border-dashed border-border px-group py-block text-center">
      <MousePointerClickIcon
        className="size-5 text-subtle-foreground"
        aria-hidden
      />
      <p className="font-heading text-body font-semibold">{title}</p>
      <p className="text-body-sm text-muted-foreground">{description}</p>
    </div>
  );
}
