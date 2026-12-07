<h1 align="center">99 Tools</h1>

<p align="center">
  <em>A growing collection of tiny, dependency-free tools that run by opening a single file.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/frontend-vanilla%20js-f7df1e?style=flat-square&labelColor=0a0a0a">
  <img src="https://img.shields.io/badge/build-none-8a8a8a?style=flat-square&labelColor=0a0a0a">
  <img src="https://img.shields.io/badge/server-none-8a8a8a?style=flat-square&labelColor=0a0a0a">
  <img src="https://img.shields.io/badge/tracking-none-3fb950?style=flat-square&labelColor=0a0a0a">
</p>

---

## Overview

99 Tools is a small collection of utilities with no build step, no server and no analytics. Each tool is a single file you open in a browser. Nothing is uploaded anywhere.

The list is intentionally short and grows one useful tool at a time.

## What is inside

| Tool | What it does | Open |
|---|---|---|
| **ASCII Art Generator** | Drop an image and it re-renders live as text art. Detail slider, six character ramps, six themes including true colour, and save as `.txt` or `.png`. Fully client-side. | `ascii-art-generator/index.html` |
| **Draw a Perfect Circle** | The classic "can you draw a circle" challenge, implemented three ways: plain HTML canvas, Java and Python. | `draw-a-circle/with html/circle.html` |

## Run

Double-click the HTML file, or serve the folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

The Java version compiles with `javac PerfectCircleGame.java`. The Python version runs with `python circle.py`.

## Project layout

```text
99tools/
├── ascii-art-generator/
│   ├── index.html
│   ├── script.js
│   ├── styles.css
│   └── README.md
└── draw-a-circle/
    ├── with html/circle.html                  # browser version
    ├── with javascript/PerfectCircleGame.java # Java version
    └── with python/circle.py                  # Python version
```

The Java source sits in a folder named `with javascript`, a naming slip kept so existing links do not break.

## Notes

- Everything is vanilla: no npm, no CDN, no analytics.
- Images never leave the browser. The ASCII generator reads them through `FileReader` and a canvas.
- Because there is no build step, the source you open is the source that runs.
