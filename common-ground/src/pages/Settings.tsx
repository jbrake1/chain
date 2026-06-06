import { Settings as SettingsIcon } from "lucide-react";

import { PageHeading } from "@/components/layout/PageHeading";
import { ComingSoon } from "@/components/ComingSoon";

export function Settings() {
  return (
    <>
      <PageHeading
        title="Settings"
        description="Your profile, preferences, and account."
      />
      <ComingSoon
        icon={SettingsIcon}
        title="Settings open up with auth"
        description="Profile (name + avatar) arrives with auth; account management and delete come at the end."
        build="Builds 1 & 9"
      />
    </>
  );
}
