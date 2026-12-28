"use strict";
/* Cupón de sorteo (Configuración): editor renglón por renglón e impresión en la térmica.
   Se imprime como imagen, así sale igual que en la vista previa. Usa S, toast, saveSettings y printBytes de index.html.
   El diseño se guarda en config/settings.cupon (texto JSON) y el próximo número en config/settings.cuponNext. */
const CUPON = (() => {
  const D = 8, HEAD_MM = 12; // 8 puntos por mm (203 dpi); papel que queda entre el cabezal y la cuchilla
  const FONTS = ["Roboto Mono", "JetBrains Mono", "Source Code Pro", "Courier Prime"];
  const NAMES = {fill: "Línea de símbolos", field: "Campo con puntos", text: "Texto", rule: "Raya", img: "Logo"};
  const line = (type, text, o = {}) => ({type, text, size: 22.6, weight: 500, font: "", align: "left", space: 0, scale: 100, gap: 1.6, ...o});
  const initial = () => ({lines: [
    line("fill", "*", {gap: 0, weight: 600}),
    line("text", "GRAN SORTEO", {align: "center", gap: 2.2}),
    line("text", "PIZZERÍA PIETRA", {align: "center", gap: .3, lock: true}),
    line("text", "Fecha: {fecha} - Cupón N° {n}", {gap: 1.8}),
    line("field", "Nombre"), line("field", "Apellido"), line("field", "Dirección"), line("field", "Documento"), line("field", "Celular"),
    line("fill", "*", {gap: 2.2, weight: 600})],
    t: {width: 72, margin: 2, top: 0, bottom: 2, extra: 0, font: "Roboto Mono", dark: 50, box: false, cut: true, digits: 4}});
  // group: renglones elegidos (se editan juntos); sel: el último que se tocó.
  const LOCK = {size: 16, scale: 70, space: -2, gap: -1}; // mínimos del renglón con el nombre del local
  let C = null, dirty = false, sel = 1, group = new Set([1]), past = [], lastKey = "", over = [], next = 1, qty = 1, batch = null, root = null, frame = 0;
  const q = s => root.querySelector(s);
  const valid = s => !!(s && s.t && Array.isArray(s.lines) && s.lines.some(l => l.lock));
  function load() {
    try { const s = JSON.parse(S.settings.cupon || ""); if (valid(s)) return s; } catch (e) {}
    return initial();
  }
  function fonts() {
    if (!document.getElementById("cu-fonts")) {
      const l = document.createElement("link"); l.id = "cu-fonts"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=JetBrains+Mono:wght@100..800&family=Roboto+Mono:wght@100..700&family=Source+Code+Pro:wght@200..900&display=swap";
      l.onload = () => ready().then(draw); document.head.append(l);
    }
  }
  // Espera las letras del diseño (sin internet sigue con la letra del equipo).
  const ready = () => Promise.race([
    Promise.all(C.lines.map(l => document.fonts.load(`${l.weight} 22px "${l.font || C.t.font}"`, "Aá1*").catch(() => {}))),
    new Promise(r => setTimeout(r, 4000))]);
  const imgs = new Map();
  const loadImg = src => new Promise(r => { if (imgs.has(src)) return r(); const i = new Image(); i.onload = () => { imgs.set(src, i); r(); }; i.onerror = () => r(); i.src = src; });
  const loadAll = () => Promise.all(C.lines.filter(l => l.type === "img").map(l => loadImg(l.text)));
  const mark = k => { if (!k || k !== lastKey) { past.push(JSON.stringify(C)); if (past.length > 60) past.shift(); } lastKey = k; dirty = true; q("#cu-undo").disabled = false; };
  const today = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`; };

  function canvasFor(n) {
    const t = C.t, W = Math.round(t.width * D / 8) * 8, m = t.margin * D, cw = W - 2 * m;
    const hOf = l => { const im = l.type === "img" && imgs.get(l.text); return l.type === "rule" ? l.size / 8 : l.type === "img" ? (im ? cw * l.scale / 100 * im.height / im.width : 0) : l.size; };
    let H = (t.top + t.bottom) * D; C.lines.forEach((l, i) => H += hOf(l) + (l.gap + (i ? t.extra : 0)) * D);
    const c = document.createElement("canvas"); c.width = W; c.height = Math.max(40, Math.ceil(H));
    const g = c.getContext("2d", {willReadFrequently: true}); g.fillStyle = "#fff"; g.fillRect(0, 0, W, c.height); g.fillStyle = "#000";
    let y = t.top * D; over = [];
    C.lines.forEach((l, i) => {
      y += (l.gap + (i ? t.extra : 0)) * D; const h = hOf(l);
      if (l.type === "rule") g.fillRect(m, Math.round(y), cw, Math.max(1, Math.round(h)));
      else if (l.type === "img") { const im = imgs.get(l.text), w = cw * l.scale / 100; if (im) g.drawImage(im, l.align === "left" ? m : l.align === "right" ? W - m - w : (W - w) / 2, y, w, h); }
      else {
        g.font = `${l.weight} ${l.size}px "${l.font || t.font}",monospace`;
        const k = l.scale / 100, adv = ch => g.measureText(ch).width * k + l.space, wide = s => [...s].reduce((a, ch) => a + adv(ch), 0);
        let s = l.text.replaceAll("{fecha}", today()).replaceAll("{n}", String(n).padStart(t.digits, "0"));
        if (l.type === "fill") { s = s || " "; s = s.repeat(Math.max(1, Math.floor((cw + .5) / Math.max(2, wide(s))))); }
        if (l.type === "field") s += ".".repeat(Math.max(0, Math.floor((cw - wide(s) + .5) / Math.max(2, adv(".")))));
        const w = wide(s); if (w > cw + 2) over.push(i + 1);
        let x = l.type === "fill" ? m + (cw - w) / 2 : l.type === "field" || l.align === "left" ? m : l.align === "right" ? W - m - w : (W - w) / 2;
        for (const ch of s) { g.save(); g.translate(x, y + l.size * .82); g.scale(k, 1); g.fillText(ch, 0, 0); g.restore(); x += adv(ch); }
      }
      y += h;
    });
    if (t.box) { g.lineWidth = 2; g.strokeStyle = "#000"; g.strokeRect(2, 2, W - 4, c.height - 4); }
    // La térmica solo imprime negro o blanco puro.
    const im = g.getImageData(0, 0, W, c.height), p = im.data, th = 90 + t.dark * 1.5;
    for (let i = 0; i < p.length; i += 4) { const v = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11 < th ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }
  // ESC/POS: la imagen va en franjas de 120 puntos para no llenar la memoria de la impresora.
  function bytesFor(n) {
    const c = canvasFor(n), w = c.width, h = c.height, p = c.getContext("2d").getImageData(0, 0, w, h).data, bpr = w / 8, b = [0x1B, 0x40, 0x1B, 0x61, 1];
    for (let y0 = 0; y0 < h; y0 += 120) {
      const k = Math.min(120, h - y0); b.push(0x1D, 0x76, 0x30, 0, bpr & 255, bpr >> 8, k & 255, k >> 8);
      for (let y = y0; y < y0 + k; y++) for (let bx = 0; bx < bpr; bx++) { let v = 0; for (let j = 0; j < 8; j++) if (p[(y * w + bx * 8 + j) * 4] < 128) v |= 0x80 >> j; b.push(v); }
    }
    b.push(0x1B, 0x61, 0, 0x1B, 0x64, 0x03); if (C.t.cut) b.push(0x1D, 0x56, 0x42, 0x00);
    return new Uint8Array(b);
  }

  // Largo del ticket en mm (sin el papel que suma la impresora hasta la cuchilla).
  function lenMm() {
    const t = C.t, cw = t.width - 2 * t.margin;
    return C.lines.reduce((a, l, i) => { const im = l.type === "img" && imgs.get(l.text); return a + l.gap + (i ? t.extra : 0) + (l.type === "rule" ? l.size / 8 / D : l.type === "img" ? (im ? cw * l.scale / 100 * im.height / im.width : 0) : l.size / D); }, t.top + t.bottom);
  }
  // Lleva el ticket al largo pedido: reparte la diferencia entre los renglones o la deja en blanco abajo.
  function setLen(mm, how) {
    mark(""); const t = C.t, n = C.lines.length - 1, lim = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) * 100) / 100, left = () => mm - lenMm();
    const spread = () => { if (n) t.extra = lim(t.extra + left() / n, -2, 15); }, below = () => { t.bottom = lim(t.bottom + left(), 0, 80); };
    if (how === "abajo") { below(); if (Math.abs(left()) > .1) spread(); } else { spread(); if (Math.abs(left()) > .1) below(); }
    if (left() < -.1) t.top = lim(t.top + left(), 0, 80);
    all(true); return Math.abs(left()) <= .2 ? "" : `Con estos renglones y tamaños de letra, el largo ${left() < 0 ? "mínimo" : "máximo"} es ${show(lenMm())} mm.`;
  }
  const show = v => String(Math.round(v * 10) / 10).replace(".", ",");

  function draw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!root || !root.isConnected) return;
      const c = canvasFor(next); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Vista previa del cupón");
      q("#cu-paper").replaceChildren(c);
      q("#cu-info").textContent = `${show(C.t.width)} mm de ancho × ${show(lenMm())} mm de largo. Arriba, la impresora suma sola unos ${HEAD_MM} mm en blanco.`;
      if (document.activeElement !== q("#cu-len")) q("#cu-len").value = Math.round(lenMm() * 10) / 10;
      q("#cu-warn").textContent = over.length ? `El renglón ${over.join(", ")} no entra: achicá la letra o el texto.` : "";
    });
  }
  function num(box, o, k, label, min, max, step) {
    const d = document.createElement("div"); d.className = "field";
    d.innerHTML = `<span>${label}</span><div class="cu-num"><input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}"><input class="text" type="number" aria-label="${label}, valor" min="${min}" max="${max}" step="${step}"></div>`;
    const [r, n] = d.querySelectorAll("input"), os = [].concat(o), same = os.every(x => x[k] === os[0][k]);
    r.value = os[0][k]; n.value = same ? os[0][k] : ""; n.placeholder = "varios";
    const set = (v, from) => { if (v === "" || !isFinite(v)) return; v = Math.min(max, Math.max(min, +v)); if (step === 1) v = Math.round(v); mark(label + [...group]); os.forEach(x => { x[k] = x.lock && k in LOCK ? Math.max(LOCK[k], v) : v; }); if (from !== r) r.value = v; if (from !== n) n.value = v; draw(); };
    r.oninput = () => set(r.value, r); n.oninput = () => set(n.value, n); n.onchange = () => { if (os.every(x => x[k] === os[0][k])) n.value = os[0][k]; }; box.append(d);
  }
  function pick(box, o, k, label, opts) {
    const l = document.createElement("label"); l.className = "field"; l.innerHTML = `<span>${label}</span>`;
    const s = document.createElement("select"); s.className = "text"; opts.forEach(([v, t]) => s.add(new Option(t, v))); const os = [].concat(o);
    if (os.every(x => x[k] === os[0][k])) s.value = os[0][k]; else { const v = new Option("Varios", "?", true, true); v.disabled = true; s.prepend(v); }
    s.onchange = () => { mark(""); os.forEach(x => { x[k] = s.value; }); ready().then(draw); }; l.append(s); box.append(l);
  }
  function check(box, o, k, label) {
    const l = document.createElement("label"); l.className = "check"; const i = document.createElement("input"); i.type = "checkbox"; i.checked = !!o[k];
    i.onchange = () => { mark(""); o[k] = i.checked; draw(); }; l.append(i, " " + label); box.append(l);
  }
  const paint = () => [...q("#cu-list").children].forEach((d, j) => { const on = group.has(j); d.classList.toggle("on", on); d.querySelector("[type=checkbox]").checked = on; });
  function choose(i) { sel = i; if (!group.has(i)) group = new Set([i]); paint(); props(); }
  function toggle(i, on) { if (on) { group.add(i); sel = i; } else if (group.size > 1) { group.delete(i); sel = Math.max(...group); } paint(); props(); }
  function list() {
    q("#cu-list").replaceChildren(...C.lines.map((l, i) => {
      const d = document.createElement("div"); d.className = "cu-it" + (group.has(i) ? " on" : "");
      const b = document.createElement("label"), k = document.createElement("input"); b.className = "cu-pick"; k.type = "checkbox"; k.checked = group.has(i); k.setAttribute("aria-label", "Seleccionar renglón " + (i + 1)); k.onchange = () => toggle(i, k.checked); b.append(k, String(i + 1));
      const t = document.createElement("input"), fixed = l.type === "img" || l.type === "rule"; t.className = "text"; t.setAttribute("aria-label", `${NAMES[l.type]}, renglón ${i + 1}`);
      t.value = fixed ? NAMES[l.type] : l.text; t.readOnly = !!l.lock || fixed;
      t.onfocus = () => choose(i); t.oninput = () => { mark("txt" + i); l.text = t.value; draw(); };
      d.append(b, t); return d;
    }));
  }
  function props() {
    const idx = [...group].sort((a, b) => a - b), ls = idx.map(i => C.lines[i]), one = ls.length === 1, b = q("#cu-props");
    const T = ls.filter(l => ["text", "field", "fill"].includes(l.type)), A = ls.filter(l => l.type === "text" || l.type === "img"), lock = ls.some(l => l.lock), only = one && lock;
    q("#cu-allsel").textContent = one ? "Marcar todos" : "Desmarcar";
    b.innerHTML = `<strong>${one ? `Renglón ${idx[0] + 1}: ${NAMES[ls[0].type].toLowerCase()}` : `${ls.length} renglones seleccionados`}</strong>${one ? "" : `<p class="hint" style="margin:0">Lo que cambies acá se aplica a todos los seleccionados.</p>`}<div class="cu-grid"></div>
      <div class="actions"><button type="button" class="btn sm">Subir</button><button type="button" class="btn sm">Bajar</button><button type="button" class="btn sm">Duplicar</button><button type="button" class="btn sm">Borrar</button></div>
      ${lock ? `<p class="hint" style="margin:0">El nombre de Pietra queda fijo porque identifica quién organiza el sorteo.</p>` : ""}`;
    const g = b.querySelector(".cu-grid"), [up, dn, du, rm] = b.querySelectorAll(".actions button");
    if (T.length) { num(g, T, "size", "Tamaño de letra", only ? LOCK.size : 8, 120, .1); num(g, T, "weight", "Grosor de letra", 100, 900, 50); num(g, T, "scale", "Ancho de letra (%)", only ? LOCK.scale : 40, 200, 1); num(g, T, "space", "Espacio entre letras", only ? LOCK.space : -6, 30, .5); }
    if (ls.every(l => l.type === "rule")) num(g, ls, "size", "Grosor de la raya", 8, 120, 1);
    if (ls.every(l => l.type === "img")) num(g, ls, "scale", "Tamaño del logo (%)", 5, 100, 1);
    num(g, ls, "gap", "Espacio arriba (mm)", only ? LOCK.gap : -5, 40, .1);
    if (A.length) pick(g, A, "align", "Alineación", [["left", "Izquierda"], ["center", "Centro"], ["right", "Derecha"]]);
    if (T.length) pick(g, T, "font", "Tipo de letra", [["", "La del ticket"], ...FONTS.map(f => [f, f])]);
    up.disabled = !idx[0]; dn.disabled = idx[idx.length - 1] === C.lines.length - 1; du.disabled = rm.disabled = ls.every(l => l.lock);
    const mv = d => { mark(""); (d < 0 ? idx : [...idx].reverse()).forEach(i => { const [l] = C.lines.splice(i, 1); C.lines.splice(i + d, 0, l); }); sel += d; group = new Set(idx.map(i => i + d)); all(true); };
    up.onclick = () => mv(-1); dn.onclick = () => mv(1);
    du.onclick = () => { mark(""); const cp = ls.filter(l => !l.lock).map(l => ({...l})), at = idx[idx.length - 1] + 1; C.lines.splice(at, 0, ...cp); sel = at; group = new Set(cp.map((_, i) => at + i)); all(true); };
    rm.onclick = () => { mark(""); C.lines = C.lines.filter((l, i) => l.lock || !group.has(i)); sel = idx[0]; all(); };
  }
  // keep: conserva la selección de varios renglones; si no, queda elegido solo "sel".
  function all(keep) {
    sel = Math.max(0, Math.min(sel, C.lines.length - 1)); if (keep !== true || [...group].some(i => i >= C.lines.length)) group = new Set([sel]); list(); props();
    const a = q("#cu-ticket"), t = C.t; a.replaceChildren();
    num(a, t, "width", "Ancho del ticket (mm)", 40, 72, .5); num(a, t, "margin", "Margen a los costados (mm)", 0, 15, .5);
    num(a, t, "top", "Blanco extra arriba (mm)", 0, 80, .5); num(a, t, "bottom", "Blanco abajo (mm)", 0, 80, .5);
    num(a, t, "extra", "Separación extra entre renglones (mm)", -2, 15, .1); num(a, t, "dark", "Intensidad del negro", 0, 100, 1);
    num(a, t, "digits", "Cifras del número", 1, 7, 1); pick(a, t, "font", "Tipo de letra del ticket", FONTS.map(f => [f, f]));
    check(a, t, "box", "Recuadro alrededor"); check(a, t, "cut", "Cortar el papel después de cada cupón");
    q("#cu-undo").disabled = !past.length; draw(); ready().then(draw);
  }
  async function store(okMsg) {
    const json = JSON.stringify(C);
    if (json.length > 400000) { toast("El diseño quedó muy pesado: usá un logo solo o más chico.", "bad"); return false; }
    const ok = await saveSettings({cupon: json, cuponNext: next}, okMsg);
    if (ok) { S.settings = {...S.settings, cupon: json, cuponNext: next}; if (JSON.stringify(C) === json) dirty = false; }
    return ok;
  }
  // De a un cupón por vez: si entra una venta en el medio, su ticket sale entre dos cupones.
  async function print() {
    const btn = q("#cu-print");
    if (batch) { batch.stop = true; btn.textContent = "Parando…"; return; }
    if (!S.printer) { toast("Conectá la impresora (arriba, en el estado de la impresora) para imprimir.", "bad"); return; }
    const me = batch = {stop: false}, total = qty, first = next; let done = 0;
    btn.textContent = "Preparando…";
    try {
      await loadAll(); await ready();
      while (done < total && !me.stop) {
        btn.textContent = `Parar (${done + 1} de ${total})`;
        const n = first + done;
        if (!await printBytes(async () => bytesFor(n))) break;
        done++; next = n + 1; if (root.isConnected) q("#cu-next").value = next;
      }
    } finally { batch = null; btn.textContent = "Imprimir"; const now = q("#cu-print"); if (now) now.textContent = "Imprimir"; }
    if (done) { toast(done === total ? (done === 1 ? "Cupón impreso" : `${done} cupones impresos`) : `Se imprimieron ${done} de ${total}`); await store(); if (root.isConnected) draw(); }
  }
  function card() {
    return `<style>
.cu-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,400px);gap:16px;align-items:start}
.cu-side{position:sticky;top:0}.cu-form{display:flex;flex-direction:column;gap:12px;min-width:0}
#cu-paper{width:100%;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.18);max-height:52vh;overflow:auto;padding:0 5%}
#cu-paper canvas{display:block;width:100%;height:auto}
#cu-list{display:grid;gap:4px}.cu-it{display:grid;grid-template-columns:54px minmax(0,1fr);gap:6px;padding:3px;border-radius:10px}
.cu-it.on{background:var(--accent-soft)}.cu-pick{display:flex;align-items:center;justify-content:center;gap:6px;font-weight:600;cursor:pointer}.cu-pick input{width:18px;height:18px;margin:0;accent-color:var(--accent)}
#cu-props{background:var(--sunk);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px}
.cu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px 18px}
.cu-num{display:grid;grid-template-columns:minmax(0,1fr) 86px;gap:10px;align-items:center}.cu-num input[type=range]{width:100%;accent-color:var(--accent)}
.cu-go{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}.cu-go .btn{grid-column:1/-1}
@media (max-width:900px){.cu-wrap{grid-template-columns:minmax(0,1fr)}.cu-side{order:-1;position:static}}
</style>
    <div class="card" id="cupon-card" style="grid-column:1/-1;overflow:visible"><header><h3>Cupón de sorteo</h3><span class="muted">Editalo e imprimilo desde acá</span></header><div class="body"><div class="cu-wrap">
      <div class="cu-form"><div class="actions" style="align-items:center;flex-wrap:wrap"><span class="hint" style="margin:0;flex:1">Marcá varios renglones para editarlos juntos.</span><button type="button" class="btn sm" id="cu-allsel">Marcar todos</button></div><div id="cu-list"></div>
        <div class="actions" style="flex-wrap:wrap"><button type="button" class="btn sm" data-cu="text">+ Texto</button><button type="button" class="btn sm" data-cu="field">+ Campo con puntos</button><button type="button" class="btn sm" data-cu="fill">+ Línea de símbolos</button><button type="button" class="btn sm" data-cu="rule">+ Raya</button><label class="btn sm" for="cu-file">+ Logo</label><input id="cu-file" type="file" accept="image/*" hidden></div>
        <p class="hint" style="margin:0">Escribí {fecha} para la fecha del día y {n} para el número de cupón.</p>
        <div id="cu-props"></div>
        <strong>Ticket completo</strong><div class="cu-grid" id="cu-ticket"></div>
        <div class="actions end" style="flex-wrap:wrap"><button type="button" class="btn ghost" id="cu-undo">Deshacer</button><button type="button" class="btn ghost" id="cu-reset">Volver al original</button><button type="button" class="btn" id="cu-save">Guardar diseño</button></div></div>
      <div class="tk-preview cu-side"><div id="cu-paper"></div><small class="muted" id="cu-info"></small><small id="cu-warn" role="status" style="color:var(--bad)"></small>
        <div class="cu-go"><label class="field"><span>Largo del ticket (mm)</span><input id="cu-len" class="text" type="number" min="10" max="300" step="any"></label><label class="field"><span>Dónde sumar o sacar</span><select id="cu-how" class="text"><option value="renglones">Entre renglones</option><option value="abajo">Blanco abajo</option></select></label></div>
        <div class="cu-go"><label class="field"><span>Próximo número</span><input id="cu-next" class="text" type="number" min="1" max="9999999" step="1"></label><label class="field"><span>Cantidad</span><input id="cu-qty" class="text" type="number" min="1" max="200" step="1"></label>
        ${S.phone ? `<p class="hint" style="margin:0;grid-column:1/-1">Desde el celular podés editar y guardar el diseño. Se imprime desde la PC de la caja.</p>` : ""}
        <button type="button" class="btn primary" id="cu-print" ${S.phone ? "hidden" : ""}>Imprimir</button></div></div>
    </div></div></div>`;
  }
  function mount(m) {
    root = m.querySelector("#cupon-card"); if (!root) return;
    if (!C || (!dirty && !batch)) { C = load(); past = []; lastKey = ""; next = Math.max(1, Number(S.settings.cuponNext) || 1); }
    fonts(); q("#cu-next").value = next; q("#cu-qty").value = qty; if (batch) q("#cu-print").textContent = "Parar";
    root.querySelectorAll("[data-cu]").forEach(b => b.onclick = () => { const k = b.dataset.cu; mark(""); C.lines.splice(++sel, 0, line(k, {text: "Texto nuevo", field: "Campo", fill: "*", rule: ""}[k])); all(); });
    const int = (el, max, put) => { el.oninput = () => { const v = Math.round(Number(el.value)); if (v >= 1 && v <= max) { put(v); draw(); } }; };
    int(q("#cu-next"), 9999999, v => { if (!batch) next = v; }); q("#cu-next").onchange = e => { e.target.value = next; };
    int(q("#cu-qty"), 200, v => { qty = v; }); q("#cu-qty").onchange = e => { e.target.value = qty; };
    q("#cu-file").onchange = e => {
      const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
      const u = URL.createObjectURL(f), i = new Image();
      i.onload = async () => {
        const k = Math.min(1, 560 / i.width, 800 / i.height), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k));
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        const s = c.toDataURL("image/jpeg", .85); await loadImg(s); mark(""); C.lines.splice(sel, 0, line("img", s, {scale: 40, align: "center"})); all();
      };
      i.onerror = () => { URL.revokeObjectURL(u); toast("No se pudo leer esa imagen. Probá con otra.", "bad"); }; i.src = u;
    };
    q("#cu-len").onchange = e => { const v = Number(e.target.value); if (v > 0) { const msg = setLen(Math.min(300, v), q("#cu-how").value); if (msg) toast(msg, "bad"); } e.target.value = Math.round(lenMm() * 10) / 10; };
    q("#cu-len").onkeydown = e => { if (e.key === "Enter") e.target.blur(); };
    q("#cu-allsel").onclick = () => { group = group.size > 1 ? new Set([sel]) : new Set(C.lines.map((_, i) => i)); paint(); props(); };
    q("#cu-undo").onclick = () => { if (!past.length) return; C = JSON.parse(past.pop()); lastKey = ""; dirty = true; loadAll().then(() => all()); };
    q("#cu-reset").onclick = () => { mark(""); C = initial(); sel = 1; all(); toast("Diseño original. Tocá Guardar diseño para dejarlo así."); };
    q("#cu-save").onclick = () => store("Diseño del cupón guardado");
    q("#cu-print").onclick = print;
    loadAll().then(() => all());
  }
  return {card, mount, bytesFor, canvasFor};
})();
