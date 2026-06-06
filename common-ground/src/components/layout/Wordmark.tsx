import { cn } from "@/lib/utils";

/** The "Common Ground — Apple Hill" wordmark. Serif, in bark-olive. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <div className={cn("leading-none", className)}>
      <div className="font-serif text-xl font-semibold tracking-tight text-bark-olive">
        Common Ground
      </div>
      <div className="eyebrow mt-0.5 text-olive">Apple Hill</div>
    </div>
  );
}
