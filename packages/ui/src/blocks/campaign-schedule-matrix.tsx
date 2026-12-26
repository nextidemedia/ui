import { ScheduleRows } from "./campaign-schedule-matrix-rows.js"
import {
  ScheduleTools,
  ScheduleSurface,
  useScheduleTools,
} from "./campaign-schedule-matrix-tools.js"
import {
  ScheduleExpanded,
  useScheduleExpanded,
} from "./campaign-schedule-matrix-expanded.js"
import * as React from "react"

import { Surface } from "@nextide/ui/components/surface"
import { cn } from "@nextide/ui/lib/utils"
import {
  createScheduleHeaderLayers,
  parseScheduleDate,
  creatorColumnWidth,
  type CampaignScheduleCreator,
  type CampaignScheduleDay,
  type CampaignScheduleBooking,
} from "./campaign-schedule-matrix-model.js"
import {
  ScheduleToolbar,
  ScheduleMetrics,
  ScheduleTimelineHeader,
  type ScheduleViewState,
} from "./campaign-schedule-matrix-views.js"
import {
  useScheduleZoom,
  type CampaignScheduleDefaultZoom,
  type ScrollRef,
} from "./campaign-schedule-matrix-zoom.js"
import { useScheduleDrag } from "./campaign-schedule-matrix-drag.js"

type CampaignScheduleMatrixProps = React.ComponentProps<typeof Surface> & {
  creators: CampaignScheduleCreator[]
  days: CampaignScheduleDay[]
  bookings: CampaignScheduleBooking[]
  overlapLayout?: "stepped"
  rowLabel?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  activeBookingId?: string
  onBookingSelect?: (booking: CampaignScheduleBooking) => void
  minimumRows?: number
  showMetrics?: boolean
  defaultZoom?: CampaignScheduleDefaultZoom
  campaignStartIndex?: number
  campaignEndIndex?: number
  editableStartIndex?: number
  editableEndIndex?: number
  onBookingChange?: (booking: CampaignScheduleBooking) => void
  onBookingDelete?: (booking: CampaignScheduleBooking) => void
  onBookingLockChange?: (
    booking: CampaignScheduleBooking,
    locked: boolean
  ) => void
  onBookingSplit?: (
    booking: CampaignScheduleBooking,
    splitIndex: number
  ) => void
  onCreatorOrderChange?: (creatorIds: string[]) => void
}

function CampaignScheduleMatrix({
  creators,
  days,
  bookings,
  overlapLayout,
  rowLabel = "Creator",
  title = "Campaign schedule",
  description = "Creator sessions arranged across campaign slots.",
  activeBookingId,
  onBookingSelect,
  minimumRows = 0,
  showMetrics = true,
  defaultZoom = "week",
  campaignStartIndex,
  campaignEndIndex,
  editableStartIndex = 0,
  editableEndIndex = days.length - 1,
  onBookingChange,
  onBookingDelete,
  onBookingLockChange,
  onBookingSplit,
  onCreatorOrderChange,
  ...props
}: CampaignScheduleMatrixProps) {
  const rootRef = React.useRef<HTMLElement>(null)
  const view = useScheduleView(days, defaultZoom)
  const tools = useScheduleTools(rootRef, view.expanded.change)
  const liveBookings = visibleBookings(creators, bookings)
  return (
    <ScheduleExpanded state={view.expanded} title={title}>
      <ScheduleSurface
        {...props}
        rootRef={rootRef}
        data-slot="campaign-schedule-matrix"
        className={cn(
          "grid content-start gap-4",
          view.expanded.expanded && "rounded-none border-0",
          props.className
        )}
      >
        <ScheduleToolbar
          title={title}
          description={description}
          zoom={view.zoom}
          zoomBy={view.zoomBy}
          expanded={view.expanded.expanded}
          onExpand={() => tools.expand(!view.expanded.expanded)}
          expandRef={view.expanded.triggerRef}
          tools={
            <ScheduleTools
              tool={tools.tool}
              onToolChange={tools.setTool}
              canCut={Boolean(onBookingSplit)}
              canDelete={Boolean(onBookingDelete)}
              canLock={Boolean(onBookingLockChange)}
            />
          }
        />
        {showMetrics && (
          <ScheduleMetrics
            creatorCount={creators.length}
            dayCount={days.length}
            bookingCount={liveBookings.length}
          />
        )}
        <ScheduleTimeline
          rowLabel={rowLabel}
          campaignStartIndex={campaignStartIndex}
          campaignEndIndex={campaignEndIndex}
          {...view}
        >
          <ScheduleRows
            creators={creators}
            minimumRows={minimumRows}
            bookings={liveBookings}
            activeBookingId={activeBookingId}
            onBookingSelect={onBookingSelect}
            editing={{
              overlapLayout,
              tool: tools.tool,
              onToolChange: tools.setTool,
              editableStartIndex,
              editableEndIndex,
              onBookingChange,
              onBookingDelete,
              onBookingLockChange,
              onBookingSplit,
              dayLabels: days.map((day) => day.date),
            }}
            reorder={{ creators, onCreatorOrderChange }}
            zoom={view.zoom}
            zoomTransition={view.zoomTransition}
            headerLayers={view.headerLayers}
            boundedDays={view.boundedDays}
          />
        </ScheduleTimeline>
      </ScheduleSurface>
    </ScheduleExpanded>
  )
}

function visibleBookings(
  creators: CampaignScheduleCreator[],
  bookings: CampaignScheduleBooking[]
) {
  const ids = new Set(creators.map((creator) => creator.id))
  return bookings.filter((booking) => ids.has(booking.creatorId))
}

function useScheduleView(
  days: CampaignScheduleDay[],
  defaultZoom: CampaignScheduleDefaultZoom
) {
  const expanded = useScheduleExpanded()
  const { scrollRef } = expanded
  const layers = useScheduleDays(days)
  return {
    expanded,
    scrollRef,
    mountScroll: expanded.mountScroll,
    ...useScheduleZoom(scrollRef, layers, defaultZoom),
  }
}

function useScheduleDays(days: CampaignScheduleDay[]) {
  const datedDays = React.useMemo(
    () =>
      days.map((day, index) => ({
        ...day,
        dateValue: parseScheduleDate(day.date, index),
        index,
      })),
    [days]
  )
  return React.useMemo(() => {
    const fitted = createScheduleHeaderLayers(datedDays)
    const last = datedDays.at(-1)
    if (!last) return { fitted, standard: fitted }
    const padding = datedDays.map((_, index) => {
      const dateValue = new Date(last.dateValue)
      dateValue.setUTCDate(dateValue.getUTCDate() + index + 1)
      const date = dateValue.toISOString().slice(0, 10)
      return { id: date, date, dateValue, index: datedDays.length + index }
    })
    return {
      fitted,
      standard: {
        ...fitted,
        month: createScheduleHeaderLayers([...datedDays, ...padding]).month,
      },
    }
  }, [datedDays])
}

function ScheduleTimeline({
  rowLabel,
  campaignStartIndex,
  campaignEndIndex,
  scrollRef,
  mountScroll,
  timelineMinWidth,
  fitting,
  animateWidth,
  zoom,
  zoomTransition,
  headerLayers,
  boundedDays,
  children,
}: ScheduleViewState & {
  rowLabel: React.ReactNode
  campaignStartIndex?: number
  campaignEndIndex?: number
  scrollRef: ScrollRef
  mountScroll: React.RefCallback<HTMLDivElement>
  timelineMinWidth: number
  fitting: boolean
  animateWidth: boolean
  children: React.ReactNode
}) {
  const { dragging, handlePointerDown, handleClickCapture } =
    useScheduleDrag(scrollRef)
  return (
    <>
      {/* react-doctor-disable-next-line react-doctor/click-events-have-key-events -- Only cancels child clicks after pointer dragging; no action to activate. */}
      <div // oxlint-disable-line jsx-a11y/no-noninteractive-element-interactions -- Named scroll region supports pointer panning, not activation.
        ref={mountScroll}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Named scroll region supports keyboard scrolling and pointer panning; it is not an activation target.
        role="region"
        aria-label="Campaign schedule timeline"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Named scroll region supports keyboard scrolling and pointer panning; it is not an activation target.
        tabIndex={0}
        data-zoom={zoom}
        data-dragging={dragging ? "true" : "false"}
        onPointerDown={handlePointerDown}
        onClickCapture={handleClickCapture}
        onDragStart={(event) => event.preventDefault()}
        className="nextide-scrollbar-none relative overflow-x-auto rounded-xl border border-nextide-line bg-background/20 outline-none select-none focus-visible:border-ring focus-visible:shadow-glow-focus focus-visible:ring-(length:--nextide-focus-ring-width) focus-visible:ring-ring focus-visible:outline-hidden"
      >
        {!fitting && (
          <div
            className={cn(
              "relative grid",
              animateWidth &&
                "transition-[width] duration-[var(--nextide-motion-layout)] ease-[var(--nextide-ease-in-out-quart)] motion-reduce:transition-none"
            )}
            style={{
              width: `max(100%, ${creatorColumnWidth + timelineMinWidth}px)`,
              gridTemplateColumns: `${creatorColumnWidth}px minmax(0, 1fr)`,
            }}
          >
            {(campaignStartIndex !== undefined ||
              campaignEndIndex !== undefined) && (
              <>
                <div className="sticky left-0 z-30 h-7 border-r border-b border-nextide-line bg-nextide-panel" />
                <div className="border-b border-nextide-line bg-background/35" />
              </>
            )}
            <ScheduleTimelineHeader
              rowLabel={rowLabel}
              zoom={zoom}
              zoomTransition={zoomTransition}
              headerLayers={headerLayers}
              boundedDays={boundedDays}
            />
            {children}
            <ScheduleCampaignMarkers
              start={campaignStartIndex}
              end={campaignEndIndex}
              boundedDays={boundedDays}
            />
          </div>
        )}
      </div>
    </>
  )
}

function ScheduleCampaignMarkers({
  start,
  end,
  boundedDays,
}: {
  start?: number
  end?: number
  boundedDays: number
}) {
  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-0 z-10"
      style={{ left: creatorColumnWidth }}
    >
      <div
        className="@container/markers absolute inset-y-0 transition-[left,right] duration-[var(--nextide-motion-layout)] motion-reduce:transition-none"
        style={{
          left: `${((start ?? 0) / boundedDays) * 100}%`,
          right: `${(1 - ((end ?? boundedDays - 1) + 1) / boundedDays) * 100}%`,
        }}
      >
        {start !== undefined && (
          <div
            data-slot="campaign-start-marker"
            className="absolute inset-y-0 left-0 border-l border-dashed border-nextide-tide/35"
          >
            <span className="absolute top-3.5 left-1 -translate-y-1/2 rounded-sm bg-nextide-panel px-1 text-ui-micro whitespace-nowrap text-nextide-tide/75 @max-[12rem]/markers:top-1.75">
              Campaign start
            </span>
          </div>
        )}
        {end !== undefined && (
          <div
            data-slot="campaign-end-marker"
            className="absolute inset-y-0 right-0 border-r border-dashed border-nextide-tide/35"
          >
            <span className="absolute top-3.5 right-1 -translate-y-1/2 rounded-sm bg-nextide-panel px-1 text-ui-micro whitespace-nowrap text-nextide-tide/75 @max-[12rem]/markers:top-5.25 @max-[12rem]/markers:right-auto @max-[12rem]/markers:left-1">
              Campaign end
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export { CampaignScheduleMatrix }
export type { CampaignScheduleDefaultZoom } from "./campaign-schedule-matrix-zoom.js"
export type {
  CampaignScheduleBooking,
  CampaignScheduleCreator,
  CampaignScheduleDay,
  CampaignScheduleTone,
  CampaignScheduleZoom,
} from "./campaign-schedule-matrix-model.js"
