# 99 Tools

A growing collection of tiny, dependency-free tools that run by opening a single file. No build step, no server, no tracking.

## What's inside

| Tool | What it does | Open this |
|---|---|---|
| **ASCII Art Generator** | Drops an image, re-renders it live as ASCII text art. Detail slider, six character ramps, six themes including true colour, save as `.txt` or `.png`. 100% client-side. | `ascii-art-generator/index.html` |
| **Draw a Perfect Circle** | The classic "can you draw a circle" challenge, written three ways: plain HTML canvas, Java, and Python. | `draw-a-circle/with html/circle.html` |

## Run

Double-click the HTML file, or serve the folder:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

The Java version compiles with `javac PerfectCircleGame.java`; the Python version runs with `python circle.py`.

## Notes

- Everything is vanilla — no npm, no CDN, no analytics.
- Images never leave the browser; the ASCII generator reads them through `FileReader` and a canvas.
