import type { Metadata } from "next"

import { ClientGuidesWorkspace } from "@/components/client-guides-workspace"

export const metadata: Metadata = {
  title: "Client Guides",
  description:
    "Create, personalize, copy, and print client-ready app usage instructions such as PWA installation, login, and troubleshooting.",
}

export default function GuidesPage() {
  return <ClientGuidesWorkspace />
}
