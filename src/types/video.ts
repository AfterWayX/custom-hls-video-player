export interface Chapter {
  title: string
  start: number
  end: number
}

export interface PlayerSource {
  hlsPlaylistUrl: string
  videoLength: number
  chapters: Chapter[]
}

export interface QualityLevel {
  id: number
  height: number
  bitrate: number
}


