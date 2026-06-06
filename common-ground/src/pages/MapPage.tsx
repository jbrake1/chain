import { Map as MapIcon } from "lucide-react";

import { PageHeading } from "@/components/layout/PageHeading";
import { ComingSoon } from "@/components/ComingSoon";

export function MapPage() {
  return (
    <>
      <PageHeading
        title="Map"
        description="The property as one bounded, zoomable aerial scene."
      />
      <ComingSoon
        icon={MapIcon}
        title="The map is being surveyed"
        description="A zoom-pan-pinch aerial with normalized zones and pins, tap-to-place tasks, and admin polygon editing."
        build="Build 5"
      />
    </>
  );
}
