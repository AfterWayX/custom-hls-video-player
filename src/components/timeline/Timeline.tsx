import type { MouseEvent } from 'react'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Chapter } from '../../types/video'

interface TimelineProps {
  duration: number
  currentTime: number
  chapters: Chapter[]
  onSeek: (time: number) => void
  formatTime: (value: number) => string
}

interface HoverState {
  time: number
  chapter: Chapter | null
  percent: number
}

export const Timeline = ({
  duration,
  currentTime,
  chapters,
  onSeek,
  formatTime,
}: TimelineProps) => {
  const [hover, setHover] = useState<HoverState | null>(null)
  const [tooltipLeftPercent, setTooltipLeftPercent] = useState<number>(50)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)

  const safeDuration = duration || 1
  const progressPercent = Math.min(
    100,
    Math.max(0, (currentTime / safeDuration) * 100),
  )

  const segments = useMemo(
    () =>
      chapters.map((chapter) => {
        const durationSec = chapter.end - chapter.start
        const playedInChapter = Math.max(
          0,
          Math.min(1, (currentTime - chapter.start) / durationSec),
        )
        return {
          chapter,
          durationSec,
          progressPercent: playedInChapter * 100,
        }
      }),
    [chapters, currentTime],
  )

  useLayoutEffect(() => {
    if (!hover || !trackRef.current || !tooltipRef.current) return
    const trackRect = trackRef.current.getBoundingClientRect()
    const tooltipRect = tooltipRef.current.getBoundingClientRect()
    const trackWidth = trackRect.width
    const tooltipWidth = tooltipRect.width
    if (trackWidth <= 0) return
    const halfTooltipPercent = (tooltipWidth / 2 / trackWidth) * 100
    const minLeft = halfTooltipPercent
    const maxLeft = 100 - halfTooltipPercent
    const clamped = Math.max(minLeft, Math.min(maxLeft, hover.percent))
    setTooltipLeftPercent(clamped)
  }, [hover])

  const computeHover = (event: MouseEvent<HTMLDivElement>): HoverState => {
    const rect = event.currentTarget.getBoundingClientRect()
    const relativeX = event.clientX - rect.left
    const clampedX = Math.min(Math.max(relativeX, 0), rect.width)
    const percent = rect.width > 0 ? clampedX / rect.width : 0
    const time = percent * safeDuration

    const chapter =
      chapters.find((c) => time >= c.start && time <= c.end) ?? null

    return {
      time,
      chapter,
      percent: percent * 100,
    }
  }

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const next = computeHover(event)
    setHover(next)
    setTooltipLeftPercent(next.percent)
  }

  const handleMouseLeave = () => {
    setHover(null)
  }

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const nextHover = computeHover(event)
    onSeek(nextHover.time)
  }

  return (
    <div
      className="timeline-root"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="timeline-track" ref={trackRef}>
        <div className="timeline-chapters">
          {segments.map(({ chapter, durationSec }) => (
            <div
              key={chapter.title}
              className="timeline-chapter"
              style={{ flex: `${durationSec} 1 0` }}
              aria-label={chapter.title}
            />
          ))}
        </div>

        <div className="timeline-progress-chapters">
          {segments.map(({ chapter, durationSec, progressPercent }) => (
            <div
              key={chapter.title}
              className="timeline-progress-segment"
              style={{ flex: `${durationSec} 1 0` }}
            >
              <div
                className="timeline-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          ))}
        </div>

        <div
          className="timeline-handle"
          style={{ left: `${progressPercent}%` }}
        />

        {hover && (
          <div
            ref={tooltipRef}
            className="timeline-tooltip"
            style={{ left: `${tooltipLeftPercent}%` }}
          >
            <div className="timeline-tooltip-title">
              {hover.chapter ? hover.chapter.title : 'No chapter'}
            </div>
            <div className="timeline-tooltip-time">
              {formatTime(hover.time)}
            </div>
            <div className="timeline-tooltip-arrow" />
          </div>
        )}
      </div>
    </div>
  )
}
