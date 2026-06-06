import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

/**
 * Calm empty state for screens whose feature lands in a later build. Keeps the
 * scaffold honest: no blank flashes, every route renders something intentional.
 */
export function ComingSoon({
  icon: Icon,
  title,
  description,
  build,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  build: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted/50 text-olive">
          <Icon className="size-6" aria-hidden />
        </span>
        <h2 className="font-serif text-xl font-semibold text-bark-olive">
          {title}
        </h2>
        <p className="max-w-sm text-muted-foreground">{description}</p>
        <p className="eyebrow text-olive">{build}</p>
      </CardContent>
    </Card>
  );
}
