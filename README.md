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

### Running the project locally

Prerequisites:

- **Node.js 20.19+ or 22.12+** (Vite warns on other versions, although it may still work).
- **npm** (comes with Node.js).

Steps:

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Open the printed URL (by default `http://localhost:5173`) in a modern browser.

4. A sample video is wired in using the assignment’s **test input** (HLS playlist URL, total length, and chapter metadata).

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

### Key implementation notes

- **Entry point**: `App.tsx` renders `VideoPlayer` with the provided test data (HLS URL, duration, and chapter list).
- **HLS integration**: `VideoElement` wraps the native `<video>` element and:
  - Uses native HLS where supported (`canPlayType('application/vnd.apple.mpegurl')`).
  - Otherwise, instantiates `Hls` from `hls.js`, attaches it to the video element, and listens for:
    - `MANIFEST_PARSED` to expose available quality levels to the parent.
    - `LEVEL_SWITCHED` to track the active resolution.
- **Resolution switching**: the parent player tracks quality levels and the selected level, and passes the requested level index back down to `VideoElement`, which sets `hls.currentLevel`.
- **Timeline + chapters**: the `Timeline` component:
  - Calculates chapter segment widths as a percentage of total duration.
  - Computes hovered time from mouse position over the bar.
  - Derives the hovered chapter from that time and shows it in a tooltip.
  - Calls back to the parent on click to seek the underlying video element.
- **Styling**:
  - Player UI is styled in `styles/player.css` with a dark, modern look:
    rounded container, soft gradients, chapter stripes, and a floating tooltip.
  - Layout is responsive down to tablet widths, collapsing the control bar for smaller screens.

### Modifying the test input

To try different videos or chapter sets, update the `testSource` object in `App.tsx`:

- `hlsPlaylistUrl`: HLS `.m3u8` URL.
- `videoLength`: total duration in seconds.
- `chapters`: array of `{ title, start, end }` objects.

The player will automatically recalculate chapter segment widths and hover behaviour based on the new chapters.

