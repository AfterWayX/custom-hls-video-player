import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import Hls from 'hls.js'
import type { QualityLevel } from '../types/video'

interface VideoElementProps {
  src: string
  onTimeUpdate?: (time: number) => void
  onDurationChange?: (duration: number) => void
  onPlayStateChange?: (isPlaying: boolean) => void
  onLevelsUpdated?: (levels: QualityLevel[]) => void
  onLevelSwitched?: (levelIndex: number) => void
  onReady?: () => void
  onError?: (message: string) => void
  requestedLevel: number // -1 means Auto
  initialVolume?: number
  initialPlaybackRate?: number
}

export const VideoElement = forwardRef<HTMLVideoElement, VideoElementProps>(
  (
    {
      src,
      onTimeUpdate,
      onDurationChange,
      onPlayStateChange,
      onLevelsUpdated,
      onLevelSwitched,
      onReady,
      onError,
      requestedLevel,
      initialVolume = 1,
      initialPlaybackRate = 1,
    },
    ref,
  ) => {
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const hlsRef = useRef<Hls | null>(null)

    useImperativeHandle(ref, () => videoRef.current!)

    useEffect(() => {
      const video = videoRef.current
      if (!video) return

      video.volume = initialVolume
      video.playbackRate = initialPlaybackRate
      video.crossOrigin = 'anonymous'

      const canPlayHlsNatively =
        video.canPlayType('application/vnd.apple.mpegurl') !== ''

      // Native HLS (Safari, some TV browsers)
      if (canPlayHlsNatively && !Hls.isSupported()) {
        // eslint-disable-next-line no-console
        console.info('[Video] Using native HLS playback')
        video.src = src
        return
      }

      if (!Hls.isSupported()) {
        const message =
          'HLS is not supported in this browser. Try Chrome, Edge, or Safari.'
        // eslint-disable-next-line no-console
        console.error('[HLS] Not supported')
        onError?.(message)
        return
      }

      // eslint-disable-next-line no-console
      console.info('[HLS] Initializing')
      const hls = new Hls()
      hlsRef.current = hls

      hls.loadSource(src)
      hls.attachMedia(video)

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        // eslint-disable-next-line no-console
        console.info('[HLS] Manifest parsed. Levels:', data.levels?.length ?? 0)

        const levels =
          data.levels?.map((level, index) => ({
            id: index,
            height: level.height ?? 0,
            bitrate: level.bitrate ?? 0,
          })) ?? []

        onLevelsUpdated?.(levels)
        onReady?.()
      })

      hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
        // eslint-disable-next-line no-console
        console.info('[HLS] Level switched to', data.level)
        onLevelSwitched?.(data.level)
      })

      hls.on(Hls.Events.ERROR, (_event, data) => {
        const details = `${data.type}/${data.details}`
        const message = data.fatal
          ? `HLS fatal error: ${details}`
          : `HLS error: ${details}`

        // eslint-disable-next-line no-console
        console.warn('[HLS] Error', message, data)
        onError?.(message)

        if (!data.fatal) return

        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            // eslint-disable-next-line no-console
            console.warn('[HLS] Recovering from network error')
            hls.startLoad()
            break
          case Hls.ErrorTypes.MEDIA_ERROR:
            // eslint-disable-next-line no-console
            console.warn('[HLS] Recovering from media error')
            hls.recoverMediaError()
            break
          default:
            // eslint-disable-next-line no-console
            console.error('[HLS] Fatal error, destroying instance')
            hls.destroy()
            hlsRef.current = null
            break
        }
      })

      return () => {
        if (hlsRef.current) {
          // eslint-disable-next-line no-console
          console.info('[HLS] Destroying instance')
          hlsRef.current.destroy()
          hlsRef.current = null
        }
      }
    }, [src])

    // Handle resolution changes (quality selector)
    useEffect(() => {
      const hls = hlsRef.current
      if (!hls) return

      // -1 => auto
      // eslint-disable-next-line no-console
      console.info('[HLS] Setting currentLevel to', requestedLevel)
      hls.currentLevel = requestedLevel
    }, [requestedLevel])

    return (
      <video
        ref={videoRef}
        className="player-video"
        onTimeUpdate={(event) => onTimeUpdate?.(event.currentTarget.currentTime)}
        onDurationChange={(event) =>
          onDurationChange?.(event.currentTarget.duration)
        }
        onLoadedMetadata={(event) => {
          onDurationChange?.(event.currentTarget.duration)
          onReady?.()
        }}
        onCanPlay={() => onReady?.()}
        onError={(event) => {
          const mediaError = event.currentTarget.error
          const message = mediaError
            ? `Media error code ${mediaError.code}`
            : 'Unknown media error'
          // eslint-disable-next-line no-console
          console.error('[Video] Element error', mediaError)
          onError?.(message)
        }}
        onPlay={() => onPlayStateChange?.(true)}
        onPause={() => onPlayStateChange?.(false)}
        playsInline
        preload="metadata"
      />
    )
  },
)

