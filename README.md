### Yeda Labs – Custom HLS Video Player

This project implements the Yeda Labs developer assignment: a custom video player built from scratch in React + TypeScript, with HLS streaming, resolution switching, chapter-based timeline, and rich timeline interactions (hover tooltip and click-to-seek).

### Tech stack

- **React + TypeScript + Vite**
- **Custom HTML5 `<video>` UI** (no third‑party player UIs)
- **HLS playback via `hls.js`** for non‑Safari browsers
- Plain **CSS** for styling, approximating the provided Figma design

### Features

- **HLS streaming** using `hls.js`, with automatic fallback to native HLS when available (e.g. Safari).
- **Resolution switching**: reads available HLS quality levels and exposes a quality dropdown (`Auto`, `720p`, `1080p`, etc.), highlighting the currently active level.
- **Chapter‑aware timeline**:
  - Chapters rendered as segments across the progress bar based on their start/end times.
  - Active chapter highlighted as the video plays.
  - On **hover**, the player shows the hovered time and corresponding chapter title in a tooltip positioned over the timeline.
  - On **click**, the player seeks to the selected time.
- **Player controls**:
  - Play / pause.
  - Current time and total duration (mm:ss / hh:mm:ss).
  - Volume slider.
  - Playback speed selector (0.5x, 1x, 1.5x, 2x).
  - Fullscreen toggle using the browser Fullscreen API.

### Setup and run

**Prerequisites**

- **Node.js** 20.19+ or 22.12+ (LTS recommended).
- **npm** (included with Node.js). Use npm to avoid Yarn PnP path issues with Vite; if you use Yarn, set `nodeLinker: node-modules` in `.yarnrc.yml`.

**Steps**

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the dev server:
   ```bash
   npm run dev
   ```

3. Open the URL printed in the terminal (e.g. `http://localhost:5173`) in a modern browser. The player loads with the sample HLS source and chapters from `App.tsx`.

**Other commands**

- **Production build:** `npm run build`
- **Preview build:** `npm run preview`
- **Lint:** `npm run lint`

**Changing the video or chapters**  
Edit the `testSource` object in `App.tsx`: `hlsPlaylistUrl`, `videoLength`, and the `chapters` array (`{ title, start, end }`). The timeline and tooltip update from that data.

### Key decisions and challenges

**Implementing chapters** was one of the more interesting parts. The goal was a single bar where both overall progress and chapter segments (with visible gaps) are shown, and where the tooltip never leaves the bar.

- **Segment layout:** Chapters are rendered with flex and `flex: durationSec 1 0` so each segment’s width is proportional to its length. A small gap between segments makes chapter boundaries clear and avoids a single solid bar.
- **Progress that respects chapters:** Instead of one full-width progress fill, progress is drawn **per chapter**: each segment has its own fill whose width is the “played fraction” of that chapter (`(currentTime - chapter.start) / (chapter.end - chapter.start)`). That keeps the same gaps visible in the played region and avoids progress overlapping into the next chapter.
- **Tooltip at the edges:** Positioning the tooltip by raw hover percent made it spill outside the bar at the ends. The fix was **ref-based clamping**: measure the track and tooltip in `useLayoutEffect`, compute min/max `left` so the tooltip stays fully inside, and clamp the hover percent to that range. The tooltip then “stops” at the container edges without using `overflow: hidden`.
- **Hover → time → chapter:** Hover position is converted to time (`percent * duration`), then the current chapter is resolved with `chapters.find(c => time >= c.start && time <= c.end)` so the tooltip shows the correct title and time.

**Other notable decisions**

- **HLS:** Use native HLS where supported (e.g. Safari); otherwise `hls.js` with `loadSource` then `attachMedia`, and stable effect dependencies to avoid repeated init and “play() interrupted” issues.
- **Controls visibility:** Bottom panel is hidden by default and shown on `.player-video-container:hover` with a short hide delay to reduce flicker when moving to the bar.
- **Fullscreen:** Fullscreen is applied to the video container (not the whole page) so only the player goes fullscreen; CSS uses `object-fit: contain` and no `max-height` so the video fills the viewport.
- **Keyboard:** Space/Enter (play/pause), M (mute toggle with stored volume), and Left/Right (seek ±5 s) are handled on the focusable video wrapper so they work after clicking the video, without capturing keys when focus is in inputs.

### Modifying the test input

Update the `testSource` object in `App.tsx`: `hlsPlaylistUrl` (HLS `.m3u8` URL), `videoLength` (seconds), and `chapters` (array of `{ title, start, end }`). The player recalculates segment widths and hover behaviour automatically.

