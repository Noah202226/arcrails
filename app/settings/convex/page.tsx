import type { Metadata } from "next"

import { ConvexSettings } from "@/components/convex-settings"

export const metadata: Metadata = {
  title: "Convex Server",
  description:
    "Configure ArcRails to connect to a Self-Hosted Convex backend or Convex Cloud.",
}

export default function ConvexSettingsPage() {
  return <ConvexSettings />
}
