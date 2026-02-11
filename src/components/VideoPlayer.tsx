import { useCallback, useRef, useState } from 'react'
import type { Chapter, PlayerSource, QualityLevel } from '../types/video'
import { ControlsBar } from './controls/ControlsBar'
import { Timeline } from './timeline/Timeline'
import { VideoElement } from './VideoElement'

interface VideoPlayerProps {
  source: PlayerSource
}

export const VideoPlayer = ({ source }: VideoPlayerProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const volumeBeforeMuteRef = useRef(1)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(source.videoLength)
  const [volume, setVolume] = useState(1)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isReady, setIsReady] = useState(false)

  const [levels, setLevels] = useState<QualityLevel[]>([])
  const [selectedLevel, setSelectedLevel] = useState<number>(-1) // -1 means Auto

  const handlePlayPause = () => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      video.pause()
      return
    }

    video
      .play()
      .then(() => console.log('Playback started'))
      .catch((err) => {
        console.error(err || 'Failed to start playback')
      })
  }

  const handleSeek = (time: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = time
    setCurrentTime(time)
  }

  const handleVolumeChange = (value: number) => {
    const video = videoRef.current
    if (!video) return
    const clamped = Math.min(1, Math.max(0, value))
    video.volume = clamped
    setVolume(clamped)
    if (clamped > 0) volumeBeforeMuteRef.current = clamped
  }

  const handleMuteToggle = () => {
    if (volume > 0) {
      volumeBeforeMuteRef.current = volume
      handleVolumeChange(0)
    } else {
      handleVolumeChange(volumeBeforeMuteRef.current || 1)
    }
  }

  const handleRateChange = (value: number) => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = value
    setPlaybackRate(value)
  }

  const toggleFullscreen = () => {
    const el = containerRef.current
    if (!el) return

    if (!document.fullscreenElement) {
      void el.requestFullscreen()
    } else {
      void document.exitFullscreen()
    }
  }

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time)
  }

  const handleDurationChange = (dur: number) => {
    if (Number.isFinite(dur) && dur > 0) {
      setDuration(dur)
    }
  }

  const handlePlayStateChange = (playing: boolean) => {
    setIsPlaying(playing)
  }

  const handleLevelsUpdated = (newLevels: QualityLevel[]) => {
    setLevels(newLevels)
  }

  const handleActiveLevelChange = (levelIndex: number) => {
    // Currently unused, but kept for possible future UI that displays active
    // rendition separately from the selected one.
    void levelIndex
  }

  const handleResolutionChange = (levelId: number) => {
    setSelectedLevel(levelId)
  }

  const formattedTime = useCallback((value: number) => {
    const totalSeconds = Math.floor(value)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    const pad = (n: number) => n.toString().padStart(2, '0')

    if (hours > 0) {
      return `${hours}:${pad(minutes)}:${pad(seconds)}`
    }
    return `${minutes}:${pad(seconds)}`
  }, [])

  const hasManualLevels = levels.length > 0

  const resolutionOptions = [
    ...(hasManualLevels
      ? [{ id: -1, label: 'Auto' }]
      : []),
    ...levels
      .slice()
      .sort((a, b) => b.height - a.height)
      .map((level) => ({
        id: level.id,
        label: `${level.height}p`,
      })),
  ]

  return (
    <div className="player-root">
      <div className="player-video-container" ref={containerRef}>
        <div
          className="player-video-wrapper"
          onClick={handlePlayPause}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              handlePlayPause()
              return
            }
            if (e.key === 'm' || e.key === 'M') {
              e.preventDefault()
              handleMuteToggle()
              return
            }
            if (e.key === 'ArrowLeft') {
              e.preventDefault()
              handleSeek(Math.max(0, currentTime - 5))
              return
            }
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              const safeDuration = duration || 0
              handleSeek(Math.min(safeDuration, currentTime + 5))
              return
            }
          }}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          <VideoElement
            ref={videoRef}
            src={source.hlsPlaylistUrl}
            onTimeUpdate={handleTimeUpdate}
            onDurationChange={handleDurationChange}
            onPlayStateChange={handlePlayStateChange}
            onLevelsUpdated={handleLevelsUpdated}
            onLevelSwitched={handleActiveLevelChange}
            onReady={() => setIsReady(true)}
            onError={(message: string) => console.error(message)}
            requestedLevel={selectedLevel}
            initialVolume={volume}
            initialPlaybackRate={playbackRate}
          />
        </div>

        {!isReady && (
          <div className="player-loading-overlay">
            Loading video…
          </div>
        )}

        <div className="player-bottom-panel">
          <Timeline
            duration={duration}
            currentTime={currentTime}
            chapters={source.chapters as Chapter[]}
            onSeek={handleSeek}
            formatTime={formattedTime}
          />

          <div className="player-controls-row">
            <ControlsBar
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              volume={volume}
              playbackRate={playbackRate}
              onPlayPause={handlePlayPause}
              onVolumeChange={handleVolumeChange}
              onRateChange={handleRateChange}
              onFullscreenToggle={toggleFullscreen}
              qualityOptions={resolutionOptions}
              selectedQualityId={selectedLevel}
              onQualityChange={handleResolutionChange}
              formatTime={formattedTime}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

