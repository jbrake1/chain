import { CalendarDays, CalendarRange, Sprout } from "lucide-react";

import { PageHeading } from "@/components/layout/PageHeading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSupabaseStatus } from "@/hooks/use-supabase-status";

const CADENCE = [
  {
    icon: Sprout,
    title: "Daily",
    description: "A five-minute log per steward — what you did, what you saw.",
  },
  {
    icon: CalendarDays,
    title: "Weekly",
    description: "A twenty-minute triage sync over the task backlog.",
  },
  {
    icon: CalendarRange,
    title: "Monthly",
    description: "A wider land review — what thrived, what needs tending.",
  },
];

function ConnectionBadge() {
  const status = useSupabaseStatus();

  if (status === "checking") {
    return <Badge variant="outline">Checking connection…</Badge>;
  }
  if (status === "connected") {
    return <Badge variant="calm">Supabase connected</Badge>;
  }
  if (status === "unconfigured") {
    return <Badge variant="attention">Connect Supabase</Badge>;
  }
  return <Badge variant="error">Connection error</Badge>;
}

export function Dashboard() {
  return (
    <>
      <PageHeading
        title="Dashboard"
        description="Tend the land in common — who is caring for it, what they're doing, and when."
        action={<ConnectionBadge />}
      />

      <section aria-labelledby="cadence-heading" className="flex flex-col gap-4">
        <h2 id="cadence-heading" className="eyebrow text-olive">
          The cadence
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {CADENCE.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader>
                <span className="flex size-9 items-center justify-center rounded-md bg-muted/50 text-bark-olive">
                  <Icon className="size-5" aria-hidden />
                </span>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Card className="mt-6">
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">
            This is the foundation scaffold. Auth, zones, the feed, tasks and the
            map arrive in the builds that follow.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
