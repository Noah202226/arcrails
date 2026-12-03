import type { Metadata } from "next"

import { StackBuilder } from "@/components/stack-builder"

export const metadata: Metadata = {
  title: "Stack Builder",
  description:
    "Pick your tech stack across Frontend, Backend, Auth, and AI Harness to generate and save project-creation prompts.",
}

export default function StacksPage() {
  return <StackBuilder />
}
