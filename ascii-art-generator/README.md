# ASCII Art Generator

Turn any image into text art, right in the browser. Drop a photo, watch it morph
into ASCII in real time, then copy it or save it as `.txt` / `.png`.

**100% client-side** — the image never leaves the device. No uploads, no servers,
no tracking. (That privacy angle is also part of the sales pitch.)

## Features

- Drag & drop, file browse, or **paste** (Ctrl/⌘+V) an image
- Live re-render as you tweak settings — great for "watch me build it" clips
- **Detail** slider (40–300 columns)
- Character sets: Standard, Detailed (70 levels), Blocks, Simple, Binary, or a **Custom** ramp
- Themes: Paper (default), Classic, Newsprint, Terminal green, Amber CRT, and **True color** (samples the image)
- Brightness, Contrast, and Invert controls
- Export: **Copy text**, **Save .txt**, **Save .png**

## Run it

No build step, no dependencies. Just open the file:

```
ascii-art-generator/index.html
```

Double-click `index.html`, or serve the folder with any static server, e.g.:

```bash
# Python
python -m http.server 8000
# then visit http://localhost:8000
```

## How it works

1. The image is drawn onto a tiny canvas sized to the chosen column count, letting
   the browser downscale it so each pixel maps to one character cell.
2. Each cell's luminance (`0.299R + 0.587G + 0.114B`, transparency flattened to the
   background) is adjusted for brightness/contrast and mapped onto the character ramp.
3. The result is painted into a `<pre>` (or colored spans for the True-color theme)
   and exported to PNG via a second canvas.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Markup and layout |
| `styles.css` | Styling (light UI, self-contained — no web fonts fetched; custom easing, press feedback, reduced-motion support) |
| `script.js`  | Image loading, ASCII conversion, exports |

## Notes & ideas for later

- Fonts use system fallbacks on purpose, so nothing is fetched from a CDN.
- Possible add-ons: animated GIF → ASCII frames, adjustable cell aspect ratio,
  HTML export with color, and a "copy as Markdown code block" button.

---

Part of the **99¢ Tools** store.
