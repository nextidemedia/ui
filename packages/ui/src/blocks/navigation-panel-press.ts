import * as React from "react"

import type {
  NavigationPanelItem,
  NavigationPanelItemIntent,
} from "./navigation-panel-types.js"

type Press = {
  itemId?: string
  element?: Element
  pointerId?: number
  release?: () => void
  down: boolean
}

/**
 * Reports a press on an item before its click lands, so a consumer can start
 * work early. The intent is released when the press ends without selecting
 * its item: a cancelled touch (such as a scroll), a pointer dragged off while
 * still down, removal of the pressed item, the next press, or unmount. A click
 * on the pressed item keeps it, because the selection follows.
 */
function useNavigationItemPress(onItemIntent?: NavigationPanelItemIntent) {
  const press = React.useRef<Press>({ down: false })
  const end = React.useCallback(() => {
    const { release } = press.current
    press.current = { down: false }
    release?.()
  }, [])
  React.useEffect(() => end, [end])
  // A pressed item can disappear without a click, for example when its branch
  // collapses; its intent ends with it.
  React.useEffect(() => {
    if (press.current.element?.isConnected === false) end()
  })

  const props = React.useCallback(
    (item: NavigationPanelItem) =>
      onItemIntent
        ? {
            onPointerDown(event: React.PointerEvent) {
              if (event.button !== 0) return
              end()
              press.current = {
                itemId: item.id,
                element: event.currentTarget,
                pointerId: event.pointerId,
                release: onItemIntent(item) ?? undefined,
                down: true,
              }
            },
            // Touch fires its leave after the finger lifts and before the click,
            // so only a leave while the pointer is still down ends the press.
            onPointerUp(event: React.PointerEvent) {
              if (event.pointerId === press.current.pointerId)
                press.current.down = false
            },
            onPointerLeave(event: React.PointerEvent) {
              if (
                event.pointerId === press.current.pointerId &&
                press.current.down
              )
                end()
            },
            onPointerCancel(event: React.PointerEvent) {
              if (event.pointerId === press.current.pointerId) end()
            },
          }
        : undefined,
    [end, onItemIntent]
  )
  // Selecting the pressed item hands its intent to the selection; selecting
  // another item leaves the pending press to end on its own.
  const commit = React.useCallback((item: NavigationPanelItem) => {
    if (press.current.itemId === item.id) press.current = { down: false }
  }, [])

  return { props, commit }
}

type NavigationItemPress = ReturnType<typeof useNavigationItemPress>

export { useNavigationItemPress, type NavigationItemPress }
