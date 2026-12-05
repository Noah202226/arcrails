import type { CreateEntryInput, HarnessEntry } from "@/lib/types"

export const CLIENT_GUIDE_TAG = "client-guide"

export type GuideTopic =
  | "pwa-install"
  | "onboarding"
  | "operations"
  | "troubleshooting"
  | "general"

export const GUIDE_TOPIC_META: Record<
  GuideTopic,
  {
    label: string
    shortLabel: string
    tag: string
    description: string
  }
> = {
  "pwa-install": {
    label: "PWA Install",
    shortLabel: "PWA Install",
    tag: "topic:pwa-install",
    description: "Installing the web app on Android, iPhone/iPad, and Desktop.",
  },
  onboarding: {
    label: "Onboarding & Login",
    shortLabel: "Login",
    tag: "topic:onboarding",
    description: "First-time sign in, account setup, and password recovery.",
  },
  operations: {
    label: "Daily Operations & Offline",
    shortLabel: "Operations",
    tag: "topic:operations",
    description: "Day-to-day usage, offline mode, syncing, and data backups.",
  },
  troubleshooting: {
    label: "Updates & Troubleshooting",
    shortLabel: "Troubleshooting",
    tag: "topic:troubleshooting",
    description: "Updating the app, refreshing cache, and fixing common issues.",
  },
  general: {
    label: "General Guide",
    shortLabel: "General",
    tag: "topic:general",
    description: "General client instructions and operational playbooks.",
  },
}

export const GUIDE_TOPIC_OPTIONS: { value: GuideTopic; label: string }[] = (
  Object.keys(GUIDE_TOPIC_META) as GuideTopic[]
).map((key) => ({
  value: key,
  label: GUIDE_TOPIC_META[key].label,
}))

export interface ClientFillValues {
  appName: string
  appUrl: string
  supportContact: string
}

export const DEFAULT_CLIENT_FILL: ClientFillValues = {
  appName: "",
  appUrl: "",
  supportContact: "",
}

export const CLIENT_PLACEHOLDERS = [
  {
    token: "{{App Name}}",
    label: "App Name",
    example: "My Client App",
  },
  {
    token: "{{App URL}}",
    label: "App URL",
    example: "https://app.example.com",
  },
  {
    token: "{{Support Contact}}",
    label: "Support Contact",
    example: "support@example.com",
  },
] as const

export function getGuideTopic(entry: HarnessEntry): GuideTopic {
  for (const key of Object.keys(GUIDE_TOPIC_META) as GuideTopic[]) {
    if (entry.tags.includes(GUIDE_TOPIC_META[key].tag)) {
      return key
    }
  }
  return "general"
}

export function getGuideDisplayTags(entry: HarnessEntry): string[] {
  return entry.tags.filter(
    (tag) => tag !== CLIENT_GUIDE_TAG && !tag.startsWith("topic:")
  )
}

export function applyClientPlaceholders(
  text: string,
  values: ClientFillValues
): string {
  const appName = values.appName.trim()
  const appUrl = values.appUrl.trim()
  const supportContact = values.supportContact.trim()

  return text
    .replace(/\{\{\s*App Name\s*\}\}/gi, appName || "{{App Name}}")
    .replace(/\{\{\s*App URL\s*\}\}/gi, appUrl || "{{App URL}}")
    .replace(
      /\{\{\s*Support Contact\s*\}\}/gi,
      supportContact || "{{Support Contact}}"
    )
}

/**
 * Converts Markdown guide content into clean, chat/email-friendly plain text
 * (great for WhatsApp, Messenger, SMS, or plain email).
 */
export function markdownToClientPlainText(
  title: string,
  markdown: string
): string {
  const normalized = markdown
    .replace(/\r\n/g, "\n")
    .replace(/^---\n[\s\S]*?\n---\n?/, "")
    .trim()

  const lines = normalized.split("\n")
  const output: string[] = [title.toUpperCase(), "=".repeat(Math.min(title.length, 48)), ""]
  let inCodeBlock = false

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~~")) {
      inCodeBlock = !inCodeBlock
      continue
    }

    if (inCodeBlock) {
      output.push(`  ${rawLine}`)
      continue
    }

    if (/^---+$/.test(trimmed)) {
      output.push("")
      continue
    }

    const h1 = trimmed.match(/^#\s+(.+)$/)
    if (h1) {
      output.push("", h1[1].replace(/[`*_]/g, "").toUpperCase(), "")
      continue
    }

    const h2 = trimmed.match(/^##\s+(.+)$/)
    if (h2) {
      output.push("", `▸ ${h2[1].replace(/[`*_]/g, "")}`)
      continue
    }

    const h3 = trimmed.match(/^###\s+(.+)$/)
    if (h3) {
      output.push("", `• ${h3[1].replace(/[`*_]/g, "")}`)
      continue
    }

    const cleaned = rawLine
      .replace(/^>\s?/, "Note: ")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^(\s*)[-*+]\s+/, "$1• ")

    output.push(cleaned)
  }

  return output
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function formatInlineMarkdownHtml(text: string): string {
  let html = escapeHtml(text)
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
    '<a href="$2">$1</a>'
  )
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>")
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>")
  return html
}

function markdownToSimplePrintHtml(markdown: string): string {
  const lines = markdown
    .replace(/\r\n/g, "\n")
    .replace(/^---\n[\s\S]*?\n---\n?/, "")
    .split("\n")

  const blocks: string[] = []
  let listType: "ul" | "ol" | null = null
  let inCode = false
  let codeLines: string[] = []

  const closeList = () => {
    if (listType) {
      blocks.push(`</${listType}>`)
      listType = null
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed.startsWith("```") || trimmed.startsWith("~~~~")) {
      closeList()
      if (!inCode) {
        inCode = true
        codeLines = []
      } else {
        inCode = false
        blocks.push(
          `<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`
        )
      }
      continue
    }

    if (inCode) {
      codeLines.push(line)
      continue
    }

    if (!trimmed) {
      closeList()
      continue
    }

    if (/^---+$/.test(trimmed)) {
      closeList()
      blocks.push("<hr />")
      continue
    }

    const h1 = trimmed.match(/^#\s+(.+)$/)
    if (h1) {
      closeList()
      blocks.push(`<h1>${formatInlineMarkdownHtml(h1[1])}</h1>`)
      continue
    }
    const h2 = trimmed.match(/^##\s+(.+)$/)
    if (h2) {
      closeList()
      blocks.push(`<h2>${formatInlineMarkdownHtml(h2[1])}</h2>`)
      continue
    }
    const h3 = trimmed.match(/^###\s+(.+)$/)
    if (h3) {
      closeList()
      blocks.push(`<h3>${formatInlineMarkdownHtml(h3[1])}</h3>`)
      continue
    }

    const quote = trimmed.match(/^>\s?(.*)$/)
    if (quote) {
      closeList()
      blocks.push(
        `<blockquote>${formatInlineMarkdownHtml(quote[1])}</blockquote>`
      )
      continue
    }

    const ul = trimmed.match(/^[-*+]\s+(.+)$/)
    if (ul) {
      if (listType !== "ul") {
        closeList()
        listType = "ul"
        blocks.push("<ul>")
      }
      blocks.push(`<li>${formatInlineMarkdownHtml(ul[1])}</li>`)
      continue
    }

    const ol = trimmed.match(/^\d+\.\s+(.+)$/)
    if (ol) {
      if (listType !== "ol") {
        closeList()
        listType = "ol"
        blocks.push("<ol>")
      }
      blocks.push(`<li>${formatInlineMarkdownHtml(ol[1])}</li>`)
      continue
    }

    closeList()
    blocks.push(`<p>${formatInlineMarkdownHtml(trimmed)}</p>`)
  }

  closeList()
  return blocks.join("\n")
}

/**
 * Opens a clean, white-background client-ready print / Save-as-PDF window
 * without any ArcRails sidebar or chrome.
 */
export function openPrintableClientGuide(opts: {
  title: string
  summary: string
  values: ClientFillValues
  markdown: string
}): boolean {
  const printWindow = window.open("", "_blank", "width=900,height=720")
  if (!printWindow) {
    return false
  }

  const filledTitle = applyClientPlaceholders(opts.title, opts.values)
  const filledSummary = applyClientPlaceholders(opts.summary, opts.values)
  const filledMarkdown = applyClientPlaceholders(opts.markdown, opts.values)
  const bodyHtml = markdownToSimplePrintHtml(filledMarkdown)

  const appName = opts.values.appName.trim()
  const appUrl = opts.values.appUrl.trim()
  const supportContact = opts.values.supportContact.trim()
  const printedDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date())

  const metaPills = [
    appName ? `<span><strong>App:</strong> ${escapeHtml(appName)}</span>` : "",
    appUrl ? `<span><strong>URL:</strong> ${escapeHtml(appUrl)}</span>` : "",
    supportContact
      ? `<span><strong>Support:</strong> ${escapeHtml(supportContact)}</span>`
      : "",
  ]
    .filter(Boolean)
    .join("")

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(filledTitle)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 36px 40px;
      line-height: 1.6;
      font-size: 14px;
    }
    .sheet { max-width: 760px; margin: 0 auto; }
    .header {
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #2563eb;
      margin-bottom: 6px;
    }
    .title { font-size: 24px; font-weight: 700; margin: 0 0 6px; line-height: 1.25; }
    .summary { color: #475569; margin: 0 0 12px; font-size: 14px; }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 12px;
      color: #334155;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 14px;
    }
    h1 { font-size: 19px; margin: 24px 0 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
    h2 { font-size: 16px; margin: 22px 0 8px; color: #0f172a; }
    h3 { font-size: 14px; margin: 16px 0 6px; color: #1e293b; }
    p { margin: 8px 0; color: #1e293b; }
    ul, ol { margin: 8px 0 14px; padding-left: 22px; }
    li { margin: 5px 0; }
    blockquote {
      margin: 14px 0;
      padding: 10px 14px;
      border-left: 3px solid #2563eb;
      background: #eff6ff;
      color: #1e3a8a;
      border-radius: 0 8px 8px 0;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      background: #f1f5f9;
      padding: 2px 5px;
      border-radius: 4px;
    }
    pre {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px;
      overflow-x: auto;
    }
    pre code { background: transparent; padding: 0; }
    hr { border: none; border-top: 1px solid #e2e8f0; margin: 18px 0; }
    a { color: #2563eb; text-decoration: underline; }
    .footer {
      margin-top: 32px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
    .print-bar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 18px;
    }
    .print-btn {
      background: #2563eb;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      body { padding: 0; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="print-bar">
      <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
    </div>
    <div class="header">
      <div class="eyebrow">App Usage Guide</div>
      <h1 class="title" style="border:none;margin:0 0 6px;padding:0;">${escapeHtml(filledTitle)}</h1>
      ${filledSummary ? `<p class="summary">${escapeHtml(filledSummary)}</p>` : ""}
      ${metaPills ? `<div class="meta">${metaPills}</div>` : ""}
    </div>
    <main>${bodyHtml}</main>
    <div class="footer">
      <span>${escapeHtml(appName || "Client App Guide")}</span>
      <span>Prepared ${escapeHtml(printedDate)}</span>
    </div>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  return true
}

export const STARTER_CLIENT_GUIDES: CreateEntryInput[] = [
  {
    title: "How to Install {{App Name}} on Your Phone or Computer (PWA)",
    category: "instruction",
    subtype: "workflow",
    summary:
      "Step-by-step instructions for installing {{App Name}} as an app icon on Android, iPhone/iPad, and Windows/Mac computers.",
    fileName: "pwa-install-guide.md",
    format: "markdown",
    targetTools: ["Android", "iOS", "Desktop"],
    tags: [CLIENT_GUIDE_TAG, GUIDE_TOPIC_META["pwa-install"].tag, "pwa", "install"],
    pinned: true,
    beforeSetup: `- You have to open a web browser and type **{{App URL}}** every time
- Browser address bars take up screen space
- Harder to find quickly among open browser tabs`,
    afterSetup: `- **{{App Name}}** appears as a dedicated app icon on your Home Screen or Desktop
- Opens full-screen like a native mobile/desktop app
- Faster launch and automatic updates whenever you open it`,
    flowchartSteps: [
      {
        title: "Open App Link",
        detail: "Visit {{App URL}} using Chrome (Android/Desktop) or Safari (iPhone/iPad)",
        phase: "input",
      },
      {
        title: "Open Browser Menu",
        detail: "Tap the Share icon (iOS), three-dots menu (Android), or Install icon in address bar (Desktop)",
        phase: "action",
      },
      {
        title: "Tap Install / Add to Home Screen",
        detail: "Confirm the app name and tap Install or Add",
        phase: "action",
      },
      {
        title: "Launch from Home Screen",
        detail: "Open {{App Name}} directly from your Home Screen or Desktop icon",
        phase: "output",
      },
    ],
    flowchartMermaid: `flowchart LR
  A["Open {{App URL}}"] --> B{"Which Device?"}
  B -->|Android Chrome| C["Tap ⋮ Menu → Install app"]
  B -->|iPhone / iPad Safari| D["Tap Share ⬆ → Add to Home Screen"]
  B -->|Windows / Mac Chrome or Edge| E["Click Install Icon in Address Bar"]
  C --> F(["App Icon Ready on Device"])
  D --> F
  E --> F`,
    content: `# How to Install {{App Name}}

You do **not** need to download {{App Name}} from the App Store or Google Play. You can install it directly from your browser in under 30 seconds.

---

## Option 1: Android Phone or Tablet (Google Chrome)

1. Open **Google Chrome** and go to **{{App URL}}**.
2. Tap the **three dots (⋮)** in the top-right corner of Chrome.
3. Tap **Install app** (or **Add to Home screen**).
4. Tap **Install** on the confirmation popup.
5. **{{App Name}}** will now appear on your Home Screen and App Drawer.

---

## Option 2: iPhone or iPad (Safari)

> **Important:** On iPhone and iPad, you must use **Safari** to install web apps.

1. Open **Safari** and go to **{{App URL}}**.
2. Tap the **Share** button (the square with an upward arrow **⬆**) at the bottom of the screen.
3. Scroll down the menu and tap **Add to Home Screen**.
4. Confirm the name (**{{App Name}}**) and tap **Add** in the top-right corner.
5. Tap the new **{{App Name}}** icon on your Home Screen to open it full-screen.

---

## Option 3: Windows or Mac Computer (Chrome or Edge)

1. Open **Google Chrome** or **Microsoft Edge** and visit **{{App URL}}**.
2. Look at the right side of the address bar and click the **Install** icon (computer screen with a download arrow).
3. Click **Install** in the prompt.
4. **{{App Name}}** opens in its own window and can be pinned to your Taskbar or Dock.

---

## Need Help?
If you have trouble installing the app, contact **{{Support Contact}}** and let us know what device you are using.`,
  },
  {
    title: "First-Time Sign In & Password Setup for {{App Name}}",
    category: "instruction",
    subtype: "workflow",
    summary:
      "Simple onboarding guide for clients logging into {{App Name}} for the first time and resetting forgotten passwords.",
    fileName: "first-time-login-guide.md",
    format: "markdown",
    targetTools: ["Web", "Mobile"],
    tags: [CLIENT_GUIDE_TAG, GUIDE_TOPIC_META.onboarding.tag, "login", "account"],
    pinned: true,
    beforeSetup: `- New team members are unsure where to log in or how to activate their account
- Password resets require messaging support manually`,
    afterSetup: `- Clients know the exact URL (**{{App URL}}**), sign-in steps, and self-service password reset flow
- Smooth first-day onboarding with fewer support requests`,
    flowchartSteps: [
      {
        title: "Open {{App Name}}",
        detail: "Launch the installed app icon or visit {{App URL}}",
        phase: "input",
      },
      {
        title: "Enter Credentials",
        detail: "Type your registered email address and password (or click the invite link)",
        phase: "action",
      },
      {
        title: "Verify & Set Password",
        detail: "Complete verification if prompted and save a strong password",
        phase: "check",
      },
      {
        title: "Ready to Operate",
        detail: "You are signed in and stay logged in on your trusted device",
        phase: "output",
      },
    ],
    content: `# First-Time Sign In Guide — {{App Name}}

Welcome to **{{App Name}}**! Follow these steps to sign in for the first time.

## 1. Open the App
- Tap the **{{App Name}}** icon on your Home Screen / Desktop, **or**
- Open your browser and go to **{{App URL}}**.

## 2. Sign In to Your Account
1. Enter the **email address** registered for your account.
2. Enter your **password** (or click the sign-in / invite link sent to your email).
3. Tap **Sign In**.

> **Tip:** On your personal phone or work computer, your browser can save your password so you do not have to re-type it every time.

## 3. Forgot Your Password?
1. On the sign-in screen, click **Forgot password?**.
2. Enter your email address and click **Send reset link**.
3. Check your inbox (and Spam/Junk folder) for the reset email.
4. Click the link and choose a new password.

## 4. Security Best Practices
- Do not share your password with other staff members — each user should have their own login.
- Always sign out if you use a shared computer.

## Need Help?
Contact **{{Support Contact}}** if your account email is not recognized or you did not receive your invite.`,
  },
  {
    title: "Updating {{App Name}}, Refreshing & Troubleshooting",
    category: "instruction",
    subtype: "workflow",
    summary:
      "How clients can get the latest app version, fix a stuck screen, and resolve common connection or display issues.",
    fileName: "troubleshooting-guide.md",
    format: "markdown",
    targetTools: ["Android", "iOS", "Desktop"],
    tags: [
      CLIENT_GUIDE_TAG,
      GUIDE_TOPIC_META.troubleshooting.tag,
      "support",
      "updates",
    ],
    pinned: false,
    beforeSetup: `- Clients stay on an older cached screen after an app update
- Minor browser glitches turn into urgent support calls`,
    afterSetup: `- Clients can refresh or update **{{App Name}}** in seconds
- Clear checklist resolves 90% of common issues before escalating to support`,
    flowchartSteps: [
      {
        title: "Check Internet",
        detail: "Confirm Wi-Fi or mobile data is connected",
        phase: "input",
      },
      {
        title: "Close & Reopen App",
        detail: "Swipe away the app and reopen it to pull the latest version",
        phase: "action",
      },
      {
        title: "Hard Refresh / Sign Out & In",
        detail: "Press Ctrl+Shift+R on Desktop or reload in browser if a screen looks outdated",
        phase: "check",
      },
      {
        title: "Contact Support if Needed",
        detail: "Send a screenshot and device info to {{Support Contact}}",
        phase: "output",
      },
    ],
    content: `# Updating & Troubleshooting {{App Name}}

Because **{{App Name}}** is a modern web app, updates happen automatically without visiting an app store. If something looks outdated or stuck, try these quick steps in order.

## 1. Get the Latest Update
- **On Phone / Tablet:** Fully close the **{{App Name}}** app (swipe it away from recent apps) and open it again.
- **On Computer:** Click the **Reload** button, or press **Ctrl + Shift + R** (Windows) / **Cmd + Shift + R** (Mac).

## 2. Check Your Internet Connection
- Make sure Wi-Fi or mobile data is turned on.
- Try opening another website to confirm your internet is active.

## 3. Sign Out and Sign Back In
If a button is not responding or your permissions were recently updated:
1. Open your profile/account menu and click **Sign Out**.
2. Close the app, reopen **{{App URL}}**, and sign back in.

## 4. Still Having Trouble?
Please contact **{{Support Contact}}** and include:
- A **screenshot** of the screen or error message.
- What you were trying to do right before the issue happened.
- Your device type (e.g. Android, iPhone, Windows Chrome).`,
  },
  {
    title: "Using {{App Name}} Offline, Syncing & Exporting Backups",
    category: "instruction",
    subtype: "workflow",
    summary:
      "Clear client instructions for working without internet, verifying data sync, and saving periodic local backups.",
    fileName: "offline-and-backup-guide.md",
    format: "markdown",
    targetTools: ["PWA", "Desktop", "Mobile"],
    tags: [
      CLIENT_GUIDE_TAG,
      GUIDE_TOPIC_META.operations.tag,
      "offline",
      "backup",
    ],
    pinned: false,
    beforeSetup: `- Clients worry they will lose work if Wi-Fi drops
- Nobody remembers how to export or restore a backup file`,
    afterSetup: `- Clients understand how offline mode and automatic sync behave
- Simple weekly backup habit keeps business data safe`,
    flowchartSteps: [
      {
        title: "Work Normally Offline",
        detail: "Continue viewing and saving records even when internet disconnects",
        phase: "action",
      },
      {
        title: "Reconnect to Internet",
        detail: "Open {{App Name}} once Wi-Fi or mobile data returns",
        phase: "input",
      },
      {
        title: "Confirm Sync Status",
        detail: "Wait a few seconds for the status indicator to show synced/connected",
        phase: "check",
      },
      {
        title: "Save Periodic Backup",
        detail: "Use Export Backup regularly and store the file in Google Drive or safe storage",
        phase: "output",
      },
    ],
    content: `# Offline Usage & Backups — {{App Name}}

Follow this guide to work smoothly even when your internet connection is unstable, and to keep safe copies of your data.

## 1. Working Offline
- If your internet drops, **{{App Name}}** keeps your data saved safely on your device.
- Avoid clearing browser site data or uninstalling the app while you have unsynced offline changes.

## 2. Syncing Back Online
1. Reconnect your device to Wi-Fi or mobile data.
2. Open **{{App Name}}** (**{{App URL}}**) and keep it open for a few seconds.
3. Check the connection badge to confirm it shows **Connected / Synced**.

## 3. Exporting a Backup Copy (Recommended Weekly)
1. Open the app toolbar or **Settings**.
2. Click **Export / Backup** to download your backup file.
3. Save the downloaded file to a safe folder (such as Google Drive, OneDrive, or a secure backup folder).

## Need Help Restoring a Backup?
Reach out to **{{Support Contact}}** and we will help you restore your file safely.`,
  },
]
