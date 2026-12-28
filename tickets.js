"use strict";
/* Tickets especiales (Configuración): el ticket de sorteo editable y la impresión de una imagen.
   Se imprimen como imagen, así la letra sale igual en cualquier impresora. Usa funciones de index.html. */
// Letra de ticketera dibujada con trazos: cada letra ocupa 12 puntos de ancho; y = 0 es el renglón y 17 el alto de las mayúsculas.
const TK_GLYPHS = {
  "F": [[1.6,0,1.6,17,9.8,17],[1.6,9,8,9]],
  "e": [[1.2,6.5,9.8,6.5,9.8,9,7.4,12,3.6,12,1.2,9,1.2,3,3.6,0,7.4,0,9.6,2]],
  "c": [[9.6,9,7.4,12,3.6,12,1.2,9,1.2,3,3.6,0,7.4,0,9.6,3]],
  "C": [[9.6,14,7.4,17,3.6,17,1.2,14,1.2,3,3.6,0,7.4,0,9.6,3]],
  "h": [[1.6,17,1.6,0],[1.6,8.5,4.6,12,7.4,12,9.4,10,9.4,0]],
  "a": [[2,10.5,3.8,12,7.2,12,9,10,9,1.6,10.4,0],[9,7,3.8,7,1.2,5,1.2,2,3.4,0,6.2,0,9,2.6]],
  "N": [[1.4,0,1.4,17,9.6,0,9.6,17]],
  "o": [[3.6,12,7.4,12,9.8,9,9.8,3,7.4,0,3.6,0,1.2,3,1.2,9,3.6,12]],
  "O": [[3.6,17,7.4,17,9.8,14,9.8,3,7.4,0,3.6,0,1.2,3,1.2,14,3.6,17]],
  "m": [[1.2,12,1.2,0],[1.2,10,3,12,4.3,12,5.5,10.4,5.5,0],[5.5,10.4,7.2,12,8.5,12,9.8,10.4,9.8,0]],
  "b": [[1.6,17,1.6,0],[1.6,8.8,4.6,12,7.4,12,9.8,9,9.8,3,7.4,0,4.6,0,1.6,3]],
  "d": [[9.4,17,9.4,0],[9.4,8.8,6.4,12,3.6,12,1.2,9,1.2,3,3.6,0,6.4,0,9.4,3]],
  "p": [[1.6,12,1.6,-3.5],[1.6,8.8,4.6,12,7.4,12,9.8,9,9.8,3,7.4,0,4.6,0,1.6,3]],
  "r": [[2.4,12,2.4,0],[2.4,8,5.4,12,7.8,12,9.6,10.4]],
  "A": [[0.8,0,5.5,17,10.2,0],[2.4,5.6,8.6,5.6]],
  "l": [[3.6,17,6,17,6,0]],
  "i": [[3.6,12,6,12,6,0],[6,15.6,6,17]],
  "D": [[1.4,0,1.4,17,6.4,17,9.6,13.6,9.6,3.4,6.4,0,1.4,0]],
  "n": [[1.6,12,1.6,0],[1.6,8.5,4.6,12,7.4,12,9.4,10,9.4,0]],
  "u": [[1.6,12,1.6,2.4,3.6,0,6.4,0,9.4,3],[9.4,12,9.4,0]],
  "t": [[5,16,5,2,6.6,0,8.4,0,9.8,1.4],[1.8,12,9.2,12]],
  "S": [[9.6,14,7.4,17,3.6,17,1.2,14.4,1.2,11.4,3.4,9.2,7.6,8,9.8,5.6,9.8,2.8,7.4,0,3.6,0,1.2,3]],
  "R": [[1.6,0,1.6,17,7,17,9.4,15,9.4,10.8,7,8.8,1.6,8.8],[5.6,8.8,9.6,0]],
  "P": [[1.6,0,1.6,17,7,17,9.4,15,9.4,10.8,7,8.8,1.6,8.8]],
  "T": [[1,17,10,17],[5.5,17,5.5,0]],
  "I": [[3,17,8,17],[5.5,17,5.5,0],[3,0,8,0]],
  "E": [[9.6,17,1.6,17,1.6,0,9.6,0],[1.6,9,8.2,9]],
  "0": [[3.6,17,7.4,17,9.8,14,9.8,3,7.4,0,3.6,0,1.2,3,1.2,14,3.6,17]],
  "1": [[3,14,6,17,6,0]],
  "2": [[1.4,13.4,1.4,14.6,3.6,17,7.4,17,9.6,14.6,9.6,11.6,1.4,2,1.4,0,9.8,0]],
  "3": [[1.4,14.4,3.6,17,7.4,17,9.4,14.8,9.4,11.4,7.2,9.2,4.4,9.2],[7.2,9.2,9.8,6.6,9.8,2.8,7.4,0,3.6,0,1.2,2.8]],
  "4": [[7.4,0,7.4,17,1.2,5,10,5]],
  "5": [[9.2,17,2,17,1.6,9,4,10.6,7.2,10.6,9.8,8,9.8,2.8,7.4,0,3.6,0,1.2,2.6]],
  "6": [[9.4,14.4,7.4,17,3.6,17,1.2,14,1.2,3,3.6,0,7.4,0,9.8,2.8,9.8,7,7.4,9.8,3.6,9.8,1.2,7]],
  "7": [[1.2,14.6,1.2,17,9.8,17,9.8,14.6,5,5,5,0]],
  "8": [[3.6,17,7.4,17,9.4,14.8,9.4,11.4,7.2,9.2,3.8,9.2,1.6,11.4,1.6,14.8,3.6,17],[3.8,9.2,1.2,6.6,1.2,2.8,3.6,0,7.4,0,9.8,2.8,9.8,6.6,7.2,9.2]],
  "9": [[1.6,2.6,3.6,0,7.4,0,9.8,3,9.8,14,7.4,17,3.6,17,1.2,14.2,1.2,10,3.6,7.2,7.4,7.2,9.8,10]],
  "/": [[1,-0.5,10,17.5]],
  "-": [[2.2,8.5,8.8,8.5]],
  "*": [[5.5,13.6,5.5,3.4],[1.2,11.2,9.8,5.8],[1.2,5.8,9.8,11.2]],
  "B": [[1.4,0,1.4,17,6.8,17,9,15,9,11,6.8,9,1.4,9],[6.8,9,9.6,6.6,9.6,2.6,7,0,1.4,0]],
  "G": [[9.6,14,7.4,17,3.6,17,1.2,14,1.2,3,3.6,0,7.4,0,9.8,2.6,9.8,8,6,8]],
  "H": [[1.4,0,1.4,17],[9.6,0,9.6,17],[1.4,9,9.6,9]],
  "J": [[4.6,17,8.6,17,8.6,3,6.4,0,3.6,0,1.4,2.8]],
  "K": [[1.4,0,1.4,17],[9.6,17,1.8,7.6],[4.4,10.6,9.8,0]],
  "L": [[1.6,17,1.6,0,9.6,0]],
  "M": [[1.2,0,1.2,17,5.5,8,9.8,17,9.8,0]],
  "Q": [[3.6,17,7.4,17,9.8,14,9.8,3,7.4,0,3.6,0,1.2,3,1.2,14,3.6,17],[6,4.6,10.2,-0.6]],
  "U": [[1.2,17,1.2,3,3.6,0,7.4,0,9.8,3,9.8,17]],
  "V": [[1,17,5.5,0,10,17]],
  "W": [[1,17,2.8,0,5.5,10,8.2,0,10,17]],
  "X": [[1.2,17,9.8,0],[9.8,17,1.2,0]],
  "Y": [[1,17,5.5,8.6,10,17],[5.5,8.6,5.5,0]],
  "Z": [[1.4,17,9.6,17,1.4,0,9.8,0]],
  "f": [[9.4,15.6,8,17,6.2,17,4.6,15,4.6,0],[1.6,11.4,8.4,11.4]],
  "g": [[9.4,12,9.4,-1.4,7.2,-3.6,3.6,-3.6,1.8,-2.2],[9.4,8.8,6.4,12,3.6,12,1.2,9,1.2,3.6,3.6,0.8,6.4,0.8,9.4,3.8]],
  "j": [[4.6,12,7.4,12,7.4,-1.4,5.2,-3.6,3,-3.6],[7.4,15.6,7.4,17]],
  "k": [[1.8,17,1.8,0],[9,12,2.2,5],[4.8,7.6,9.6,0]],
  "q": [[9.4,12,9.4,-3.6],[9.4,8.8,6.4,12,3.6,12,1.2,9,1.2,3,3.6,0,6.4,0,9.4,3]],
  "s": [[9.2,10,7.4,12,3.6,12,1.6,10.2,1.6,8.4,3.6,6.8,7.4,5.6,9.6,4,9.6,1.8,7.4,0,3.4,0,1.2,1.8]],
  "v": [[1.2,12,5.5,0,9.8,12]],
  "w": [[1,12,3,0,5.5,8,8,0,10,12]],
  "x": [[1.4,12,9.6,0],[9.6,12,1.4,0]],
  "y": [[1.2,12,5.7,1],[9.8,12,4.6,-2.2,3,-3.6,1.6,-3.6]],
  "z": [[1.6,12,9.4,12,1.6,0,9.6,0]],
  "ı": [[3.6,12,6,12,6,0]],
  "$": [[9.4,13,7.4,15,3.6,15,1.4,13,1.4,10.6,3.6,9,7.4,8,9.6,6.2,9.6,4,7.4,2,3.6,2,1.2,4],[5.5,17.6,5.5,-0.6]],
  "%": [[9.8,17,1.2,0],[2.6,17,4,15.6,4,13.6,2.6,12.2,1.2,13.6,1.2,15.6,2.6,17],[8.4,4.8,9.8,3.4,9.8,1.4,8.4,0,7,1.4,7,3.4,8.4,4.8]],
  "(": [[8,18,5,14,5,3,8,-1]],
  ")": [[3,18,6,14,6,3,3,-1]],
  ",": [[5.8,1.4,5.8,0,4,-3]],
  ";": [[5.8,1.4,5.8,0,4,-3],[5.6,9,5.6,10]],
  "!": [[5.5,17,5.5,5],[5.5,0.4,5.5,0]],
  "¡": [[5.5,-3,5.5,8],[5.5,12,5.5,12.4]],
  "?": [[1.4,14,3.6,17,7.4,17,9.6,14.6,9.6,11.6,5.5,8,5.5,5],[5.5,0.4,5.5,0]],
  "¿": [[9.6,-0.4,7.4,-3,3.6,-3,1.4,-0.8,1.4,2,5.5,5.4,5.5,8],[5.5,12,5.5,12.4]],
  "'": [[5.5,17,5.5,13]],
  "\"": [[3.6,17,3.6,13],[7.4,17,7.4,13]],
  "+": [[5.5,13,5.5,4],[1.4,8.5,9.6,8.5]],
  "=": [[1.4,11,9.6,11],[1.4,6,9.6,6]],
  "#": [[4,16,2.8,1],[8.2,16,7,1],[1,11.4,10,11.4],[1,5.6,10,5.6]],
  "_": [[0,-2,12,-2]],
  "°": [[4.4,17,6.6,17,7.8,15.6,7.8,13.6,6.6,12.2,4.4,12.2,3.2,13.6,3.2,15.6,4.4,17]],
  "&": [[9.8,0,2.6,12.4,2.6,15,4.2,17,6,17,7.4,15,7.4,12.6,1.4,6,1.4,2.4,3.6,0,6.2,0,9.8,6]],
  "@": [[9.6,2,7.4,0,3.6,0,1.2,3,1.2,14,3.6,17,7.4,17,9.8,14,9.8,6,8.2,5,6,5,4.4,7,4.4,10,6,12,7.6,12,7.6,5]],
  "·": [[5.3,8.5,5.7,8.5]],
  "─": [[0,8.5,12,8.5]],
  "º": [[4.4,17,6.6,17,7.8,15.6,7.8,13.6,6.6,12.2,4.4,12.2,3.2,13.6,3.2,15.6,4.4,17]],
  "–": [[2.2,8.5,8.8,8.5]],
  "—": [[2.2,8.5,8.8,8.5]],
};
// Marcas que se suman a la letra base (á, ñ, ü…). Se dibujan sobre la altura de la letra.
const TK_MARKS = {"\u0301": [[5.2, 2, 7, 5]], "\u0300": [[5.8, 2, 4, 5]], "\u0303": [[2.4, 2.6, 4, 4.2, 6.8, 2.8, 8.6, 4.4]], "\u0308": [[3.4, 3, 3.4, 3.8], [7.6, 3, 7.6, 3.8]], "\u0302": [[3, 2.2, 5.5, 4.6, 8, 2.2]]};
const TK_K = .86, TK_CW = 12; // alto relativo de la letra y ancho de cada letra, en puntos de impresora (8 por mm)

// Grosor del trazo en puntos de impresora: [ancho, alto].
const TK_PENS = {fina: [1, 1], media: [2, 1], gruesa: [2, 2]};
// Escribe un renglón centrado en la altura cy. Va punto por punto (sin suavizado) para que todas las letras tengan el mismo grosor.
function tkText(ctx, s, x, cy, scale = 1, weight = "fina") {
  const [pw, ph] = (TK_PENS[weight] || TK_PENS.fina).map(n => n * scale);
  const base = cy + 8.5 * TK_K * scale, X = v => Math.round(x + v * scale - pw / 2), Y = v => Math.round(base - v * TK_K * scale - ph / 2);
  ctx.fillStyle = "#000";
  const strokes = (list, dy) => list.forEach(l => {
    for (let i = 0; i + 3 < l.length; i += 2) {
      const x0 = X(l[i]), y0 = Y(l[i + 1] + dy), dx = X(l[i + 2]) - x0, d = Y(l[i + 3] + dy) - y0, n = Math.max(Math.abs(dx), Math.abs(d), 1);
      for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(x0 + dx * k / n), Math.round(y0 + d * k / n), pw, ph);
    }
  });
  const dot = (weight === "gruesa" ? 3 : 2) * scale;
  for (const ch of String(s)) {
    if (ch === "." || ch === ":") (ch === "." ? [0] : [1.5, 8.5]).forEach(y => ctx.fillRect(Math.round(x + 5.5 * scale - dot / 2), Math.round(base - y * TK_K * scale - dot + scale), dot, dot));
    else if (TK_GLYPHS[ch]) strokes(TK_GLYPHS[ch], 0);
    else {
      const [b, ...marks] = ch.normalize("NFD"), lower = b === b.toLowerCase();
      const g = TK_GLYPHS[b === "i" && marks.length ? "ı" : b];
      if (g) { strokes(g, 0); marks.forEach(m => TK_MARKS[m] && strokes(TK_MARKS[m], lower ? 12 : 16)); }
      else if (ch.trim()) strokes(TK_GLYPHS["?"], 0);
    }
    x += TK_CW * scale;
  }
}
// Deja la imagen en blanco o negro puro, que es lo único que imprime una térmica.
function tkBitonal(c) {
  const x = c.getContext("2d"), im = x.getImageData(0, 0, c.width, c.height), p = im.data;
  for (let i = 0; i < p.length; i += 4) { const v = p[i] < 140 ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
function tkCanvas(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", {willReadFrequently: true}); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); return c;
}
const tkPaper = () => Number((tkDraft || S.ticket).paper) === 80 ? 80 : 58;
const tkDots = () => tkPaper() === 80 ? 576 : 384;

/* ---------- Ticket de sorteo ---------- */
const RAFFLE_DEFAULT = {sep: "*", title: "SORTEO PIETRA", big: false, dateLabel: "Fecha:", today: true, date: "", num: true, digits: 7, next: 1, n2: "", n3: "", weight: "fina", margin: "0", fields: "Nombre\nApellido\nDirección\nDocumento\nCelular", fill: ".", foot: ""};
function raffleNow() {
  const o = S.settings.raffle || {}, R = {...RAFFLE_DEFAULT, ...o};
  if (o.dateMode && o.today == null) { // diseño guardado con la versión anterior
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(o.date || "");
    R.today = o.dateMode === "hoy"; R.date = o.dateMode === "fija" && m ? `${m[3]}/${m[2]}/${m[1]}` : "";
  }
  delete R.dateMode; return R;
}
// El ticket siempre lleva el nombre del local: si el título no lo tiene, se agrega arriba.
function raffleTitle(R) {
  const name = String(S.settings.businessName || "").trim() || "Pietra", t = rLines(R.title);
  return catKey(t.join(" ")).includes(catKey(name)) ? t : [name.toUpperCase(), ...t];
}
const rLines = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
const slashDate = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const raffleDate = R => R.today ? slashDate(new Date()) : String(R.date || "").trim();
// Dibuja el ticket con las medidas del original: 40 letras por renglón en papel de 80 mm (32 en 58 mm), 4,5 mm entre renglones.
function raffleCanvas(R, n) {
  const dots = tkDots(), cols = tkPaper() === 80 ? 40 : 32, left = tkPaper() === 80 ? 32 : 0;
  const rows = []; let y = 12;
  const add = (t, gap, o = {}) => { if (rows.length) y += gap; else if (o.scale === 2) y += 10; rows.push({t, y, ...o}); };
  const sep = String(R.sep || "").trim().slice(0, 1);
  if (sep) add(sep.repeat(cols), 0);
  const scale = R.big ? 2 : 1;
  const title = raffleTitle(R).flatMap(t => wrapText(t, Math.floor(cols / scale)));
  title.forEach((t, i) => add(t, R.big ? (i ? 48 : 48) : (i ? 36 : 42), {c: true, scale}));
  const date = raffleDate(R), num = R.num ? String(n).padStart(Math.min(10, Math.max(1, Number(R.digits) || 1)), "0") : "";
  const codes = R.num ? [num, R.n2, R.n3].map(v => String(v ?? "").trim()).filter(Boolean) : [];
  const line = [[String(R.dateLabel || "").trim(), date].filter(Boolean).join(" "), ...codes].filter(Boolean).join(" - ");
  const head = line ? wrapText(line, cols) : [];
  head.forEach((t, i) => add(t, i ? 36 : title.length ? 54 : 60));
  const fill = String(R.fill || "").slice(0, 1) || " ";
  rLines(R.fields).forEach((t, i) => add(padR(t, cols).slice(0, Math.min(t.length, cols)) + fill.repeat(Math.max(0, cols - t.length)), i || head.length ? 36 : 54));
  rLines(R.foot).flatMap(t => wrapText(t, cols)).forEach((t, i) => add(t, i ? 32 : 46, {c: true}));
  if (sep) add(sep.repeat(cols), 51);
  const c = tkCanvas(dots, Math.ceil(y + 16)), x = c.getContext("2d");
  rows.forEach(r => { const s = r.scale || 1; tkText(x, r.t, left + (r.c ? Math.round((cols - r.t.length * s) / 2 * TK_CW) : 0), r.y, s, R.weight); });
  return tkBitonal(c);
}

/* ---------- Imagen ---------- */
// mode "texto": compara cada punto con su alrededor, así una foto con sombras queda con fondo blanco. "foto": tramado de puntos.
function imageCanvas(img, P) {
  const dots = tkDots(), w = Math.max(8, Math.round(dots * (Number(P.width) || 100) / 100)), h = Math.max(1, Math.round(img.height * w / img.width));
  const c = tkCanvas(dots, h), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, Math.round((dots - w) / 2), 0, w, h);
  const im = x.getImageData(0, 0, dots, h), p = im.data, g = new Float32Array(dots * h), lvl = Number(P.level) || 0;
  for (let i = 0; i < g.length; i++) g[i] = .299 * p[i * 4] + .587 * p[i * 4 + 1] + .114 * p[i * 4 + 2];
  const out = new Uint8Array(g.length); // 1 = negro
  if (P.mode === "foto") {
    for (let y = 0; y < h; y++) for (let q = 0; q < dots; q++) {
      const i = y * dots + q, old = g[i] - lvl * 1.5, v = old < 128 ? 0 : 255, e = old - v; out[i] = v ? 0 : 1;
      if (q + 1 < dots) g[i + 1] += e * 7 / 16;
      if (y + 1 < h) { if (q) g[i + dots - 1] += e * 3 / 16; g[i + dots] += e * 5 / 16; if (q + 1 < dots) g[i + dots + 1] += e / 16; }
    }
  } else {
    const W = dots + 1, I = new Float64Array(W * (h + 1)), r = 20;
    for (let y = 0; y < h; y++) { let s = 0; for (let q = 0; q < dots; q++) { s += g[y * dots + q]; I[(y + 1) * W + q + 1] = I[y * W + q + 1] + s; } }
    for (let y = 0; y < h; y++) for (let q = 0; q < dots; q++) {
      const x0 = Math.max(0, q - r), x1 = Math.min(dots, q + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      const mean = (I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0]) / ((x1 - x0) * (y1 - y0)), v = g[y * dots + q];
      out[y * dots + q] = v < 50 + lvl * .5 || v < mean * (.8 + lvl / 400) ? 1 : 0;
    }
  }
  for (let i = 0; i < out.length; i++) { p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = out[i] ? 0 : 255; p[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
const loadImg = src => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("img")); i.src = src; });
// Recorta y/o gira, y achica a lo que puede imprimir la térmica para que entre liviana en la base de datos.
function shrinkImage(img, box, turn) {
  const b = box || {x: 0, y: 0, w: img.width, h: img.height}, side = turn ? b.h : b.w, tall = turn ? b.w : b.h;
  const k = Math.min(1, 800 / side, 2400 / tall), w = Math.max(1, Math.round(side * k)), h = Math.max(1, Math.round(tall * k));
  const c = tkCanvas(w, h), x = c.getContext("2d"); x.imageSmoothingQuality = "high";
  if (turn) { x.translate(w, 0); x.rotate(Math.PI / 2); x.drawImage(img, b.x, b.y, b.w, b.h, 0, 0, h, w); } else x.drawImage(img, b.x, b.y, b.w, b.h, 0, 0, w, h);
  let q = .85, u = c.toDataURL("image/jpeg", q); while (u.length > 280000 && q > .3) { q -= .12; u = c.toDataURL("image/jpeg", q); }
  return u;
}

/* ---------- Impresión ---------- */
// La imagen se manda en franjas para no llenar la memoria de la impresora.
function canvasBytes(c) {
  return new Uint8Array([0x1B, 0x40, 0x1B, 0x61, 0, ...rasterBytes(c), 0x1B, 0x64, 0x03, 0x1D, 0x56, 0x42, 0x00]);
}
function rasterBytes(c) {
  const w = c.width, h = c.height, p = c.getContext("2d").getImageData(0, 0, w, h).data, bpr = w / 8, b = [];
  for (let y0 = 0; y0 < h; y0 += 120) {
    const n = Math.min(120, h - y0); b.push(0x1D, 0x76, 0x30, 0, bpr & 255, bpr >> 8, n & 255, n >> 8);
    for (let y = y0; y < y0 + n; y++) for (let bx = 0; bx < bpr; bx++) { let v = 0; for (let k = 0; k < 8; k++) if (p[(y * w + bx * 8 + k) * 4] < 128) v |= 0x80 >> k; b.push(v); }
  }
  return b;
}
/* Margen chico: entre el cabezal y la cuchilla quedan unos 12 mm de papel, que salen en blanco arriba de cada ticket.
   Para achicarlo, se corta cuando ya se imprimió el comienzo del ticket siguiente: el corte cae justo entre los dos. */
const HEAD_CUT = 96; // distancia cabezal-cuchilla, en puntos (8 por mm)
const MARGINS = {1: 64, 2: 48, 3: 32};
const CUT = [0x1D, 0x56, 0x01];
function blankRows(n) { const b = []; for (; n > 0; n -= 120) { const k = Math.min(120, n); b.push(0x1D, 0x76, 0x30, 0, 1, 0, k, 0, ...new Array(k).fill(0)); } return b; }
function tightBytes(c, m) {
  const w = c.width, p = c.getContext("2d").getImageData(0, 0, w, c.height).data, ink = [];
  for (let y = 0; y < c.height; y++) { let k = false; for (let q = 0; q < w && !k; q++) k = p[(y * w + q) * 4] < 128; ink.push(k); }
  const top = ink.indexOf(true), end = ink.lastIndexOf(true) + 1, blank = y => !ink[y - 1] && !ink[y];
  // El corte frena el papel un instante: se busca el renglón vacío más cercano para que no caiga sobre una letra.
  let cut = top + HEAD_CUT - m; for (let d = 0; d < 40; d++) { if (blank(cut - d)) { cut -= d; break; } if (blank(cut + d)) { cut += d; break; } }
  const rows = (a, b) => { const x = tkCanvas(w, b - a); x.getContext("2d").drawImage(c, 0, -a); return rasterBytes(x); };
  const b = [0x1B, 0x40, 0x1B, 0x61, 0];
  if (printTail) b.push(...blankRows(printTail.m + HEAD_CUT - (cut - top)));
  b.push(...rows(top, cut), ...CUT, ...rows(cut, end));
  printTail = {m, bytes: [...blankRows(HEAD_CUT + m), ...CUT]};
  return new Uint8Array(b);
}
let batch = null; // tanda en curso: {stop}
const copiesOf = el => Math.min(200, Math.max(1, Math.round(Number(el.value)) || 1));
// Imprime de a un ticket. Si entra una venta en el medio, su ticket sale entre dos de estos.
async function printBatch(total, make, btn, label, margin = () => 0) {
  if (batch) { batch.stop = true; return 0; }
  if (!S.printer) { toast("No hay impresora conectada.", "bad"); return 0; }
  const me = batch = {stop: false}; let done = 0;
  document.querySelectorAll("[data-batch]").forEach(b => { if (b !== btn) b.disabled = true; });
  try {
    while (done < total && !me.stop) {
      btn.textContent = `Parar (${done + 1} de ${total})`;
      const m = margin(done);
      if (!await printBytes(async () => m ? tightBytes(make(done), m) : canvasBytes(make(done)), !!m)) break;
      done++;
    }
    if (printTail) await printBytes(async () => new Uint8Array(0)); // último corte
  } finally { batch = null; btn.textContent = label; document.querySelectorAll("[data-batch]").forEach(b => { b.disabled = false; }); }
  if (done) toast(done === total ? `${plural(done, "ticket impreso", "tickets impresos")}` : `Se imprimieron ${done} de ${total}`);
  return done;
}

/* ---------- Tarjetas en Configuración ---------- */
function specialTicketCards() {
  const R = raffleNow(), opt = (v, l, cur) => `<option value="${v}" ${v === cur ? "selected" : ""}>${l}</option>`;
  const P = S.settings.printImg || {};
  return `<div class="card" style="grid-column:1/-1"><header><h3>Ticket de sorteo</h3><span class="muted">Cada sector se puede cambiar; la letra queda igual</span></header><div class="body">
    <div class="tk-wrap tk-special"><div class="form">
      <label class="field"><span>Título (uno o más renglones; siempre lleva el nombre del local)</span><textarea id="r-title" class="text" style="min-height:54px">${esc(R.title)}</textarea></label>
      <label class="check"><input type="checkbox" id="r-big" ${R.big ? "checked" : ""}> Título en letra grande</label>
      <div class="row2"><label class="field"><span>Palabra antes de la fecha</span><input id="r-dateLabel" class="text" maxlength="20" value="${esc(R.dateLabel)}"></label>
        <label class="field"><span>Fecha (sale tal cual la escribís)</span><input id="r-date" class="text" maxlength="20" placeholder="29/12/2026" value="${esc(R.today ? slashDate(new Date()) : R.date)}"></label></div>
      <label class="check"><input type="checkbox" id="r-today" ${R.today ? "checked" : ""}> Usar siempre la fecha del día que imprimo</label>
      <label class="check"><input type="checkbox" id="r-num" ${R.num ? "checked" : ""}> Numerar los tickets</label>
      <div class="tk-nums" id="r-numbox"><label class="field"><span>Próximo número</span><input id="r-next" type="number" min="0" step="1" value="${esc(R.next)}"></label><b>-</b>
        <label class="field"><span>Segundo</span><input id="r-n2" class="text" inputmode="numeric" maxlength="6" value="${esc(R.n2)}"></label><b>-</b>
        <label class="field"><span>Tercero</span><input id="r-n3" class="text" inputmode="numeric" maxlength="6" value="${esc(R.n3)}"></label>
        <label class="field"><span>Cifras del primero</span><input id="r-digits" type="number" min="1" max="10" step="1" value="${esc(R.digits)}"></label></div>
      <label class="field"><span>Datos para llenar (uno por renglón)</span><textarea id="r-fields" class="text" style="min-height:124px">${esc(R.fields)}</textarea></label>
      <label class="field"><span>Texto al pie (opcional: premio, día del sorteo, WhatsApp)</span><textarea id="r-foot" class="text" style="min-height:54px">${esc(R.foot)}</textarea></label>
      <div class="row2"><label class="field"><span>Símbolo de las líneas de arriba y abajo</span><input id="r-sep" class="text" maxlength="1" value="${esc(R.sep)}"></label>
        <label class="field"><span>Símbolo para completar</span><input id="r-fill" class="text" maxlength="1" value="${esc(R.fill)}"></label></div>
      <div class="row2"><label class="field"><span>Grosor de la letra</span><select id="r-weight">${opt("fina", "Fina", R.weight)}${opt("media", "Media", R.weight)}${opt("gruesa", "Gruesa", R.weight)}</select></label>
        <label class="field"><span>Espacio en blanco arriba y abajo</span><select id="r-margin">${opt("0", "Grande (como antes)", R.margin)}${opt("1", "Prueba 1", R.margin)}${opt("2", "Prueba 2", R.margin)}${opt("3", "Prueba 3", R.margin)}</select></label></div>
      <div class="actions"><button class="btn sm" id="r-test" data-batch>Imprimir las 3 pruebas de espacio</button></div>
      <div class="actions end"><button class="btn ghost" id="r-reset">Volver al original</button><button class="btn" id="r-save">Guardar diseño</button></div>
    </div>
    <div class="tk-preview"><div class="tk-paper" id="r-preview"></div><small class="muted" id="r-info"></small>
      <div class="tk-print"><label class="field"><span>Cantidad</span><input id="r-copies" type="number" min="1" max="200" step="1" value="1"></label><button class="btn primary" id="r-print" data-batch>Imprimir</button></div></div></div>
  </div></div>

  <div class="card" style="grid-column:1/-1"><header><h3>Imprimir una imagen</h3><span class="muted">Un ticket, un cartel, un dibujo</span></header><div class="body">
    <div class="tk-wrap tk-special"><div class="form">
      <div class="actions"><label class="btn" for="i-file">Elegir imagen</label><input id="i-file" type="file" accept="image/*" hidden><button class="btn ghost" id="i-clear">Quitar</button></div>
      <div id="i-tools" class="form">
        <div class="field"><span>Para recortar, marcá con el mouse o el dedo la parte que querés</span><div class="tk-crop" id="i-crop"><img id="i-src" alt="Imagen elegida" draggable="false"><i id="i-box" hidden></i></div></div>
        <div class="actions"><button class="btn sm" id="i-cut" disabled>Recortar</button><button class="btn sm" id="i-turn">Girar</button><button class="btn sm ghost" id="i-undo" hidden>Volver a la imagen entera</button></div>
        <div class="field"><span>Tipo de imagen</span><div class="seg" style="grid-template-columns:1fr 1fr" role="radiogroup"><label><input type="radio" name="i-mode" value="texto" ${P.mode !== "foto" ? "checked" : ""}>Ticket o texto</label><label><input type="radio" name="i-mode" value="foto" ${P.mode === "foto" ? "checked" : ""}>Foto o dibujo</label></div></div>
        <label class="field"><span>Más clara o más oscura</span><input id="i-level" type="range" min="-50" max="50" step="5" value="${Number(P.level) || 0}"></label>
        <label class="field"><span>Tamaño en el papel</span><input id="i-width" type="range" min="30" max="100" step="5" value="${Number(P.width) || 100}"></label>
        <div class="actions end"><button class="btn" id="i-save">Guardar imagen</button></div>
      </div></div>
    <div class="tk-preview"><div class="tk-paper" id="i-preview"></div><small class="muted" id="i-info"></small>
      <div class="tk-print"><label class="field"><span>Cantidad</span><input id="i-copies" type="number" min="1" max="200" step="1" value="1"></label><button class="btn primary" id="i-print" data-batch>Imprimir</button></div></div></div>
  </div></div>`;
}
function mountSpecialTickets(m) {
  const box0 = m.querySelector("[data-cfg]"), q = s => box0.querySelector(s), cm = c => String(Math.round((c.height / 8 + 11) / 10 * 10) / 10).replace(".", ",");
  /* Sorteo */
  let R = raffleNow();
  const readR = () => {
    ["title", "dateLabel", "date", "n2", "n3", "weight", "margin", "fields", "foot", "sep", "fill"].forEach(k => { R[k] = q("#r-" + k).value; });
    R.today = q("#r-today").checked; R.big = q("#r-big").checked; R.num = q("#r-num").checked;
    R.next = Math.max(0, Math.round(Number(q("#r-next").value)) || 0); R.digits = Math.min(10, Math.max(1, Math.round(Number(q("#r-digits").value)) || 1));
  };
  const showR = () => {
    readR(); q("#r-date").disabled = R.today; if (R.today) q("#r-date").value = slashDate(new Date()); q("#r-numbox").hidden = !R.num;
    const c = raffleCanvas(R, R.next), n = copiesOf(q("#r-copies")); q("#r-preview").replaceChildren(c);
    q("#r-info").textContent = `Papel de ${tkPaper()} mm · unos ${MARGINS[R.margin] ? cm({height: c.height - 112 + 2 * MARGINS[R.margin]}) : cm(c)} cm` + (R.num && n > 1 ? ` · del ${R.next} al ${R.next + n - 1}` : "");
  };
  const saveR = msg => { S.settings = {...S.settings, raffle: {...R}}; return saveSettings({raffle: {...R}}, msg); };
  m.querySelectorAll("[id^='r-']").forEach(e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) e.addEventListener("input", showR); });
  q("#r-save").onclick = () => { readR(); saveR("Diseño del ticket guardado"); };
  q("#r-reset").onclick = () => {
    const {next, margin} = R; R = {...RAFFLE_DEFAULT, next, margin};
    ["title", "dateLabel", "date", "n2", "n3", "weight", "margin", "fields", "foot", "sep", "fill", "next", "digits"].forEach(k => { q("#r-" + k).value = R[k]; });
    q("#r-today").checked = R.today; q("#r-big").checked = R.big; q("#r-num").checked = R.num; showR(); toast("Diseño original. Tocá Guardar diseño para dejarlo así.");
  };
  q("#r-print").onclick = async e => {
    if (batch) { batch.stop = true; return; }
    if (!S.printer) { toast("No hay impresora conectada.", "bad"); return; }
    readR(); const D = {...R}, first = R.next, total = copiesOf(q("#r-copies")); let next = first;
    // Los números se reservan antes de empezar: si se cierra la app o falla la impresora, puede saltearse alguno pero no se repite.
    const keep = n => { S.settings = {...S.settings, raffle: {...D, next: n}}; return saveSettings({raffle: {...D, next: n}}); };
    const reserved = D.num ? keep(first + total) : null;
    await printBatch(total, i => { next = first + i + 1; return raffleCanvas(D, first + i); }, e.target, "Imprimir", () => MARGINS[D.margin] || 0);
    if (!D.num) return;
    const el = q("#r-next"); el.value = next; if (el.isConnected) showR();
    await reserved; if (next !== first + total) keep(next);
  };
  // Tres tickets iguales con distinto espacio en blanco, marcados al pie. No gastan números.
  q("#r-test").onclick = e => {
    if (batch) { batch.stop = true; return; }
    readR(); const D = {...R}; printBatch(3, i => raffleCanvas({...D, foot: `PRUEBA ${i + 1}`}, D.next), e.target, "Imprimir las 3 pruebas de espacio", i => MARGINS[i + 1]);
  };
  /* Imagen */
  let P = {mode: "texto", level: 0, width: 100, src: "", ...(S.settings.printImg || {})}, img = null, full = null, box = null, seq = 0;
  const showI = () => {
    const has = !!img; q("#i-tools").hidden = !has; q("#i-clear").hidden = !has; q("#i-print").disabled = !has || !!batch;
    if (!has) { q("#i-preview").innerHTML = `<p class="hint" style="padding:24px 12px;text-align:center">Elegí una imagen y acá ves cómo sale impresa.</p>`; q("#i-info").textContent = ""; return; }
    const c = imageCanvas(img, P); q("#i-preview").replaceChildren(c); q("#i-info").textContent = `Papel de ${tkPaper()} mm · unos ${cm(c)} cm`;
  };
  const setImg = async src => {
    const my = ++seq, i = await loadImg(src); if (my !== seq) return;
    img = i; P.src = src; box = null; q("#i-box").hidden = true; q("#i-cut").disabled = true; q("#i-src").src = src; q("#i-undo").hidden = !full || full === src; showI();
  };
  q("#i-file").onchange = async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
    const u = URL.createObjectURL(f);
    try { full = shrinkImage(await loadImg(u)); await setImg(full); } catch (err) { toast("No se pudo leer esa imagen. Probá con una foto JPG o PNG.", "bad"); }
    URL.revokeObjectURL(u);
  };
  q("#i-clear").onclick = async () => {
    seq++; img = full = null; P.src = ""; showI();
    if (S.settings.printImg && await saveSettings({printImg: null}, "Imagen quitada")) S.settings = {...S.settings, printImg: null};
  };
  const crop = q("#i-crop"), im = q("#i-src"), bx = q("#i-box"); let from = null;
  const at = e => { const r = im.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  crop.onpointerdown = e => { from = at(e); crop.setPointerCapture(e.pointerId); e.preventDefault(); };
  crop.onpointermove = e => {
    if (!from) return; const [a, b] = at(e), [c, d] = from;
    box = {x: Math.min(a, c), y: Math.min(b, d), w: Math.abs(a - c), h: Math.abs(b - d)};
    bx.hidden = false; bx.style.cssText = `left:${box.x * 100}%;top:${box.y * 100}%;width:${box.w * 100}%;height:${box.h * 100}%`;
  };
  crop.onpointerup = crop.onpointercancel = () => { from = null; if (box && (box.w < .03 || box.h < .03)) { box = null; bx.hidden = true; } q("#i-cut").disabled = !box; };
  q("#i-cut").onclick = () => { if (!box || !img) return; setImg(shrinkImage(img, {x: box.x * img.width, y: box.y * img.height, w: box.w * img.width, h: box.h * img.height})); };
  q("#i-turn").onclick = () => { if (img) setImg(shrinkImage(img, null, true)); };
  q("#i-undo").onclick = () => setImg(full);
  m.querySelectorAll("input[name=i-mode]").forEach(r => { r.onchange = () => { P.mode = r.value; showI(); }; });
  q("#i-level").oninput = e => { P.level = Number(e.target.value); showI(); };
  q("#i-width").oninput = e => { P.width = Number(e.target.value); showI(); };
  q("#i-save").onclick = async () => { if (await saveSettings({printImg: {...P}}, "Imagen guardada")) S.settings = {...S.settings, printImg: {...P}}; };
  q("#i-print").onclick = e => {
    if (batch) { batch.stop = true; return; }
    if (!img) return; const c = imageCanvas(img, P); printBatch(copiesOf(q("#i-copies")), () => c, e.target, "Imprimir");
  };
  // El ancho del papel se elige en la tarjeta Ticket.
  m.querySelectorAll("input[name=t-paper]").forEach(r => r.addEventListener("change", () => { showR(); showI(); }));
  showR(); showI(); if (P.src) setImg(P.src).catch(() => {});
}
