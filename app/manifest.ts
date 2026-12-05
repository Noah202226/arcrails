import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ArcRails — AI Harnessing, Rules & Instructions Vault",
    short_name: "ArcRails",
    description:
      "Save, organize, copy, and export AI system prompts, personas, workflows, skills, AGENTS.md rules, MCP setups, stack templates, and client guides.",
    start_url: "/",
    display: "standalone",
    background_color: "#101A2A",
    theme_color: "#101A2A",
    icons: [
      {
        src: "/arcrails-app-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  }
}
