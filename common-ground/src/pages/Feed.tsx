import { ScrollText } from "lucide-react";

import { PageHeading } from "@/components/layout/PageHeading";
import { ComingSoon } from "@/components/ComingSoon";

export function Feed() {
  return (
    <>
      <PageHeading
        title="Feed"
        description="One quiet stream — daily logs and quick updates together."
      />
      <ComingSoon
        icon={ScrollText}
        title="The feed is on its way"
        description="Daily Log and Live Feed merge into a single stream with hashtag, zone and post-type filters."
        build="Build 3"
      />
    </>
  );
}
