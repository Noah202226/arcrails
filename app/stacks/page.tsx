import type { Metadata } from "next"

import { StackBuilder } from "@/components/stack-builder"

export const metadata: Metadata = {
  title: "Stack Templates",
  description:
    "Browse, create, edit, and copy reusable tech stack templates and setup prompts for new projects.",
}

export default function StacksPage() {
  return <StackBuilder />
}
