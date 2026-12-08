import { cn } from "@/lib/utils";
import type { TypeToken } from "@/features/style-guide/data";

interface TypeSpecimenProps {
  token: TypeToken;
}

/** One row of the type scale: token metadata on the left, live sample on the right. */
export function TypeSpecimen({ token }: TypeSpecimenProps) {
  return (
    <div className="flex flex-col gap-tight border-b py-base last:border-b-0 md:flex-row md:items-baseline md:gap-group">
      <dl className="flex shrink-0 gap-base font-mono text-caption text-subtle-foreground md:w-56 md:flex-col md:gap-hairline">
        <div>
          <dt className="sr-only">Token</dt>
          <dd className="text-foreground">text-{token.name}</dd>
        </div>
        <div>
          <dt className="sr-only">Size and line height</dt>
          <dd>
            {token.size} / {token.lineHeight}
          </dd>
        </div>
      </dl>
      <p
        className={cn(
          "min-w-0 flex-1",
          token.className,
          token.fontClass,
          token.weightClass,
        )}
      >
        {token.sample}
      </p>
    </div>
  );
}
