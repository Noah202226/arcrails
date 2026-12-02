import * as React from "react"

import { LibraryWorkspace } from "@/components/library-workspace"

export default function Page() {
  return (
    <React.Suspense fallback={null}>
      <LibraryWorkspace />
    </React.Suspense>
  )
}
