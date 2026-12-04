import * as React from "react"

import type {
  NavigationPanelItem,
  NavigationPanelItemIntent,
} from "./navigation-panel-types.js"

/**
 * Reports a press on an item before its click lands, so a consumer can start
 * work early. The intent is released when the press ends without a click: a
 * cancelled touch (such as a scroll), a pointer dragged off while still down,
 * the next press, or unmount. A click keeps it, because the selection follows.
 */
function useNavigationItemPress(onItemIntent?: NavigationPanelItemIntent) {
  const press = React.useRef<{ release?: () => void; down: boolean }>({
    down: false,
  })
  const end = React.useCallback(() => {
    const { release } = press.current
    press.current = { down: false }
    release?.()
  }, [])
  React.useEffect(() => end, [end])

  const props = React.useCallback(
    (item: NavigationPanelItem) =>
      onItemIntent
        ? {
            onPointerDown(event: React.PointerEvent) {
              if (event.button !== 0) return
              end()
              press.current = {
                release: onItemIntent(item) ?? undefined,
                down: true,
              }
            },
            // Touch fires its leave after the finger lifts and before the click,
            // so only a leave while the pointer is still down ends the press.
            onPointerUp() {
              press.current.down = false
            },
            onPointerLeave() {
              if (press.current.down) end()
            },
            onPointerCancel: end,
          }
        : undefined,
    [end, onItemIntent]
  )
  const commit = React.useCallback(() => {
    press.current = { down: false }
  }, [])

  return { props, commit }
}

type NavigationItemPress = ReturnType<typeof useNavigationItemPress>

export { useNavigationItemPress, type NavigationItemPress }
