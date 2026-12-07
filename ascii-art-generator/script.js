"use strict";

/* ---------- Character ramps (dark -> light) ---------- */
const RAMPS = {
  standard: "@%#*+=-:. ",
  detailed: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ",
  blocks: "█▓▒░ ",
  simple: "#+-. ",
  binary: "10 ",
};

/* ---------- Themes ---------- */
const THEMES = {
  paper:     { fg: "#1b1a16", bg: "#faf8f3", color: false },
  classic:   { fg: "#e8edf2", bg: "#0b0d10", color: false },
  newsprint: { fg: "#15110a", bg: "#f3ead6", color: false },
  terminal:  { fg: "#2bff88", bg: "#031107", color: false },
  amber:     { fg: "#ffb000", bg: "#1a0f00", color: false },
  color:     { fg: "#e8edf2", bg: "#0b0d10", color: true },
};

const FONT_ASPECT = 0.5; // a monospace cell is ~2x taller than wide

/* ---------- State ---------- */
const state = {
  img: null,
  lines: [],        // array of strings (the ASCII)
  colorRows: [],    // when color theme: array of arrays of "#rrggbb"
  cols: 120,
};

/* ---------- Elements ---------- */
const els = {
  dropzone: document.getElementById("dropzone"),
  fileInput: document.getElementById("fileInput"),
  browseBtn: document.getElementById("browseBtn"),
  width: document.getElementById("width"),
  widthVal: document.getElementById("widthVal"),
  charset: document.getElementById("charset"),
  customWrap: document.getElementById("customWrap"),
  customRamp: document.getElementById("customRamp"),
  theme: document.getElementById("theme"),
  brightness: document.getElementById("brightness"),
  brightnessVal: document.getElementById("brightnessVal"),
  contrast: document.getElementById("contrast"),
  contrastVal: document.getElementById("contrastVal"),
  invert: document.getElementById("invert"),
  copyBtn: document.getElementById("copyBtn"),
  txtBtn: document.getElementById("txtBtn"),
  pngBtn: document.getElementById("pngBtn"),
  status: document.getElementById("status"),
  out: document.getElementById("asciiOut"),
  preview: document.getElementById("previewPanel"),
  sampler: document.getElementById("sampler"),
};

const sctx = els.sampler.getContext("2d", { willReadFrequently: true });

/* ---------- Helpers ---------- */
function currentRamp() {
  if (els.charset.value === "custom") {
    const r = els.customRamp.value;
    return r.length >= 2 ? r : RAMPS.standard;
  }
  return RAMPS[els.charset.value] || RAMPS.standard;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/* ---------- Core: image -> ASCII ----------
   opts.animate plays the reveal. We only pass it for *occasional* actions
   (loading an image, switching theme) — never on slider drags, which fire
   many times a second and would feel janky if re-animated each frame. */
function render(opts = {}) {
  if (!state.img) return;

  const cols = state.cols;
  const aspect = state.img.naturalHeight / state.img.naturalWidth;
  const rows = Math.max(1, Math.round(cols * aspect * FONT_ASPECT));

  // Downscale the image straight to the target grid; one pixel == one cell.
  els.sampler.width = cols;
  els.sampler.height = rows;
  sctx.clearRect(0, 0, cols, rows);
  sctx.drawImage(state.img, 0, 0, cols, rows);

  const data = sctx.getImageData(0, 0, cols, rows).data;

  const ramp = currentRamp();
  const last = ramp.length - 1;
  const invert = els.invert.checked;
  const brightness = parseInt(els.brightness.value, 10);          // -100..100
  const contrastRaw = parseInt(els.contrast.value, 10);           // -100..100
  const contrast = (contrastRaw / 100) * 1.5;                     // factor
  const cFactor = (1 + contrast) / (1.0001 - contrast);
  const useColor = THEMES[els.theme.value].color;

  const lines = new Array(rows);
  const colorRows = useColor ? new Array(rows) : null;

  for (let y = 0; y < rows; y++) {
    let line = "";
    const colorRow = useColor ? new Array(cols) : null;
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      let r = data[i], g = data[i + 1], b = data[i + 2];
      const a = data[i + 3] / 255;

      // Treat transparency as background (light) so cut-outs read cleanly.
      let lum = (0.299 * r + 0.587 * g + 0.114 * b);
      lum = lum * a + 255 * (1 - a);

      // brightness + contrast
      lum += brightness;
      lum = cFactor * (lum - 128) + 128;
      lum = clamp(lum, 0, 255);

      let t = lum / 255;            // 0 dark .. 1 light
      if (invert) t = 1 - t;

      // ramp is dark->light, so brightest pixel -> last char (space)
      const idx = clamp(Math.round(t * last), 0, last);
      line += ramp[idx];

      if (useColor) {
        // keep source color but lift very dark pixels so they stay visible
        const boost = 1.15;
        const cr = clamp(Math.round(r * boost), 0, 255);
        const cg = clamp(Math.round(g * boost), 0, 255);
        const cb = clamp(Math.round(b * boost), 0, 255);
        colorRow[x] = `rgb(${cr},${cg},${cb})`;
      }
    }
    lines[y] = line;
    if (useColor) colorRows[y] = colorRow;
  }

  state.lines = lines;
  state.colorRows = colorRows || [];
  paint();
  fitToWidth();
  setReady(true);
  if (opts.animate) playReveal();
  els.status.textContent = `${cols} × ${rows} characters`;
}

/* One-shot reveal animation (restart by removing the class + forcing reflow) */
function playReveal() {
  els.out.classList.remove("reveal");
  void els.out.offsetWidth; // force reflow so the animation can replay
  els.out.classList.add("reveal");
}

/* ---------- Paint to the <pre> ---------- */
function paint() {
  const theme = THEMES[els.theme.value];
  els.preview.style.background = theme.bg;
  els.out.style.color = theme.fg;

  if (!theme.color) {
    els.out.textContent = state.lines.join("\n");
    return;
  }
  // colored output: build spans (escape HTML)
  let html = "";
  for (let y = 0; y < state.lines.length; y++) {
    const line = state.lines[y];
    const colors = state.colorRows[y];
    for (let x = 0; x < line.length; x++) {
      const ch = line[x];
      const safe = ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === "&" ? "&amp;" : ch;
      html += `<span style="color:${colors[x]}">${safe}</span>`;
    }
    html += "\n";
  }
  els.out.innerHTML = html;
}

/* ---------- Fit the art to the available width ---------- */
function fitToWidth() {
  const cols = state.cols;
  if (!cols) return;
  const avail = els.preview.clientWidth - 24;
  // monospace glyph width ≈ 0.6 of font-size
  let fontSize = avail / (cols * 0.6);
  fontSize = clamp(fontSize, 2, 14);
  els.out.style.fontSize = fontSize.toFixed(2) + "px";
}

function setReady(ready) {
  document.body.classList.toggle("has-art", ready);
  els.copyBtn.disabled = !ready;
  els.txtBtn.disabled = !ready;
  els.pngBtn.disabled = !ready;
}

/* ---------- Load an image from a File / Blob ---------- */
function loadFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    els.status.textContent = "That doesn't look like an image.";
    return;
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    state.img = img;
    URL.revokeObjectURL(url);
    render({ animate: true });
  };
  img.onerror = () => {
    els.status.textContent = "Couldn't read that image.";
    URL.revokeObjectURL(url);
  };
  img.src = url;
  els.status.textContent = "Rendering…";
}

/* ---------- Exports ---------- */
function getPlainText() { return state.lines.join("\n"); }

function download(filename, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function exportPng() {
  const theme = THEMES[els.theme.value];
  const lines = state.lines;
  if (!lines.length) return;

  const cellW = 8;                 // px per char
  const lineH = cellW * 1.7;       // vertical advance per row
  const cols = state.cols;
  const pad = cellW * 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(cols * cellW + pad * 2);
  canvas.height = Math.ceil(lines.length * lineH + pad * 2);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${cellW * 1.6}px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
  ctx.textBaseline = "top";

  for (let y = 0; y < lines.length; y++) {
    const line = lines[y];
    const py = pad + y * lineH;
    if (theme.color) {
      const colors = state.colorRows[y];
      for (let x = 0; x < line.length; x++) {
        ctx.fillStyle = colors[x];
        ctx.fillText(line[x], pad + x * cellW, py);
      }
    } else {
      ctx.fillStyle = theme.fg;
      ctx.fillText(line, pad, py);
    }
  }

  canvas.toBlob((blob) => download("ascii-art.png", blob), "image/png");
}

/* ---------- Wire up events ---------- */
els.browseBtn.addEventListener("click", () => els.fileInput.click());
els.dropzone.addEventListener("click", (e) => {
  if (e.target !== els.browseBtn) els.fileInput.click();
});
els.fileInput.addEventListener("change", (e) => {
  if (e.target.files[0]) loadFile(e.target.files[0]);
});

["dragenter", "dragover"].forEach((ev) =>
  els.dropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    els.dropzone.classList.add("drag");
  })
);
["dragleave", "drop"].forEach((ev) =>
  els.dropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    els.dropzone.classList.remove("drag");
  })
);
els.dropzone.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) loadFile(file);
});

// Paste an image from the clipboard
window.addEventListener("paste", (e) => {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      loadFile(item.getAsFile());
      break;
    }
  }
});

// Live controls
els.width.addEventListener("input", () => {
  state.cols = parseInt(els.width.value, 10);
  els.widthVal.textContent = state.cols;
  render();
});
els.brightness.addEventListener("input", () => {
  els.brightnessVal.textContent = els.brightness.value;
  render();
});
els.contrast.addEventListener("input", () => {
  els.contrastVal.textContent = els.contrast.value;
  render();
});
els.charset.addEventListener("change", () => {
  els.customWrap.hidden = els.charset.value !== "custom";
  render();
});
els.customRamp.addEventListener("input", render);
els.theme.addEventListener("change", () => render({ animate: true }));
els.invert.addEventListener("change", render);

window.addEventListener("resize", fitToWidth);

// Export buttons
els.copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(getPlainText());
    flash(els.copyBtn, "Copied!");
  } catch {
    els.status.textContent = "Copy failed — your browser blocked clipboard access.";
  }
});
els.txtBtn.addEventListener("click", () => {
  download("ascii-art.txt", new Blob([getPlainText()], { type: "text/plain" }));
});
els.pngBtn.addEventListener("click", exportPng);

function flash(btn, msg) {
  const original = btn.textContent;
  btn.textContent = msg;
  setTimeout(() => (btn.textContent = original), 1200);
}

// initialise display values
els.widthVal.textContent = els.width.value;
state.cols = parseInt(els.width.value, 10);
