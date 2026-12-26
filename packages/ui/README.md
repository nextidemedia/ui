# @nextide/ui

Shared Nextide React components and product interface patterns built with
shadcn/ui and Base UI.

## Install

Your app must provide React 19, React DOM 19 and Tailwind CSS 4. In a Vite React
app, install a published release and Tailwind's Vite plugin. The example uses
version 2.9.1. Keep compatible version ranges and commit your lockfile.

```bash
npm install @nextide/ui@2.9.1
npm install --save-dev tailwindcss@4.3.3 @tailwindcss/vite@4.3.3
```

Enable the plugin alongside React.

```ts
// vite.config.ts
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

Import the shared stylesheet once in the application entry point, before your
own styles.

```tsx
// src/main.tsx
import "@nextide/ui/globals.css"
import "./app.css"
```

For a primary brand lockup, single-line hero or report masthead, optionally
import the display face after the shared stylesheet.

```tsx
import "@nextide/ui/display-font.css"
```

This loads Obviously Bold for `font-display`. Without it the utility uses the
standard UI stack. Keep controls, navigation labels, forms, tables, metrics and
body text on that stack so they need no baseline adjustments.

## Use

Find a control in the
[component map](https://github.com/nextidemedia/ui/blob/main/docs/component-map.md)
and check
[responsive behavior](https://github.com/nextidemedia/ui/blob/main/docs/responsive-support.md).
These guides track the development branch, which may include changes since your
installed version.

Import from public subpaths under `components/*`, `blocks/*`, `hooks/*` or
`lib/*`. The two stylesheet exports are `globals.css` and `display-font.css`.
Avoid internal `src` and `dist` paths.

```tsx
import { AppShell } from "@nextide/ui/blocks/app-shell"
import { useStagedDrawer } from "@nextide/ui/hooks/use-staged-drawer"
```

Use Base UI's `render` prop to make a button the trigger. This keeps one
interactive element. Radix's `asChild` convention does not apply here.

```tsx
import { Button } from "@nextide/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nextide/ui/components/popover"

export function Details() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Open details
      </PopoverTrigger>
      <PopoverContent>Changes are saved automatically.</PopoverContent>
    </Popover>
  )
}
```

## Notifications

Mount `<Toaster />` once at the application root. Call `toast` after the action
succeeds. The library announces the message politely and handles dismissal.

```tsx
import { Toaster, toast } from "@nextide/ui/components/toast"

export function App() {
  return (
    <>
      <button onClick={copyLink}>Copy link</button>
      <Toaster />
    </>
  )
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    toast({ title: "Link copied", tone: "success" })
  } catch {
    toast({ title: "Copy the link from the address bar", tone: "warning" })
  }
}
```

`description` is optional. `tone` accepts `success`, `info` (default) or
`warning`.

## v2 foundation

Use tonal surfaces and reserve signal color for the current action and state.
The Tailwind type scale provides `text-ui-brand`, `text-ui-display`,
`text-ui-headline`, `text-ui-title`, `text-ui-body`, `text-ui-label`,
`text-ui-caption` and `text-ui-micro`. Everyday UI uses weights 400 and 500.
Only Brand and Display use 700.

Named surface radii resolve to 8, 10 or 12 pixels. True circles and data marks
are the only rounder exceptions. Shared motion uses 120, 160, 220 and 300
millisecond tokens for instant, control, state and layout changes.

This package is publicly downloadable but proprietary. No license to copy,
modify, or redistribute it is granted.
