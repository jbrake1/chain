import { ListChecks } from "lucide-react";

import { PageHeading } from "@/components/layout/PageHeading";
import { ComingSoon } from "@/components/ComingSoon";

export function Tasks() {
  return (
    <>
      <PageHeading
        title="Tasks"
        description="The backlog and daily calendar for weekly triage."
      />
      <ComingSoon
        icon={ListChecks}
        title="Tasks land in their own pass"
        description="List and calendar views, an audited edit history, comments, and view tracking."
        build="Build 4"
      />
    </>
  );
}
