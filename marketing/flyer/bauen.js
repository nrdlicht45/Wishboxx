/**
 * Baut die Druckdateien aus texte.json:
 *   druck/wishboxx-flyer-a6.pdf      (2 Seiten, 105 × 148 mm + 3 mm Beschnitt)
 *   druck/wishboxx-aufsteller-a5.pdf (1 Seite, 148 × 210 mm + 3 mm Beschnitt)
 *   druck/wishboxx-mini-7x7.pdf      (2 Seiten, 70 × 70 mm + 3 mm Beschnitt)
 * Danach werden QR-Code, Schriften, Farben und Seitengröße in den fertigen PDFs geprüft.
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");
const QRCode = require("qrcode");
const jsQR = require("jsqr");
const { PNG } = require("pngjs");
const { PDFDocument, PDFName, PDFNumber, PDFArray, PDFDict, PDFRawStream, PDFString, decodePDFRawStream } = require("pdf-lib");

const T = JSON.parse(fs.readFileSync(path.join(__dirname, "texte.json"), "utf8"));
const OUT = path.join(__dirname, "druck");
const BLEED = 3;
const MM = 72 / 25.4;

/** Farben der App (src/app/globals.css) und ihre Druckfarben in Prozent C, M, Y, K. */
const COLORS = {
  "#000000": [0, 0, 0, 100],
  "#ffffff": [0, 0, 0, 0],
  "#2a2140": [70, 75, 20, 60],
  "#6b6282": [60, 58, 25, 15],
  "#4f8bff": [70, 42, 0, 0],
  "#a86bff": [48, 62, 0, 0],
  "#f45fb0": [0, 75, 0, 0],
  "#c8378a": [15, 88, 5, 0],
  "#5b3fb8": [78, 82, 0, 0],
  "#fde7f4": [0, 12, 0, 0],
  "#f1ebff": [6, 9, 0, 0],
  "#ddf2ff": [14, 0, 0, 0],
  "#ebe4f5": [8, 10, 0, 0],
  "#fbe3f2": [0, 14, 0, 0],
  "#e9e2ff": [9, 12, 0, 0],
  "#e2f6ee": [13, 0, 9, 0],
  "#11785a": [85, 25, 70, 15],
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, "fonts", f)).toString("base64")})`;

const ICONS = {
  gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-1.5-3.5-6-4-6-1.2C6 9 12 8 12 8s6 1 6-1.2C18 4 13.5 4.5 12 8z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/><path d="M10 20v-5h4v5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  puzzle: '<path d="M4 8h5a2.3 2.3 0 1 1 4 0h5v4.5a2.3 2.3 0 1 1 0 4V21H4z"/>',
  kreide: '<path d="M4.5 20l1.2-5L15.5 5.2a2.7 2.7 0 0 1 3.8 3.8L9.5 18.8z"/><path d="M13.3 7.4l3.8 3.8M13 21h7"/>',
  buch: '<path d="M12 6.5C10 5 7 4.5 3 4.8v13.4c4-.3 7 .2 9 1.8 2-1.6 5-2.1 9-1.8V4.8c-4-.3-7 .2-9 1.7zM12 6.5V20"/>',
};
const icon = (n, size, color = "currentColor", w = 1.9) =>
  `<svg width="${size}mm" height="${size}mm" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

let gid = 0;
const stops = '<stop offset="0" stop-color="#4f8bff"/><stop offset=".5" stop-color="#a86bff"/><stop offset="1" stop-color="#f45fb0"/>';
const grad = (id, diag) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="${diag ? 1 : 0}">${stops}</linearGradient>`;

/** Zeile im Farbverlauf. Als SVG, damit die Schrift im Druck scharf bleibt. */
function gradText(text, size, width) {
  const id = `g${gid++}`;
  return `<svg class="gt" width="${width}mm" height="${size * 1.3}mm" viewBox="0 0 ${width} ${size * 1.3}"><defs>${grad(id)}</defs>
    <text x="${width / 2}" y="${size}" text-anchor="middle" font-family="BoxxRund" font-weight="700" font-size="${size}" fill="url(#${id})">${esc(text)}</text></svg>`;
}

function logo(size) {
  const id = `g${gid++}`;
  return `<div class="logo" style="font-size:${size * 0.78}mm"><svg width="${size}mm" height="${size}mm" viewBox="0 0 512 512"><defs>${grad(id, true)}</defs>
    <rect width="512" height="512" rx="130" fill="url(#${id})"/>
    <g transform="translate(256 272)" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">
    <rect x="-120" y="-40" width="240" height="160" rx="26"/><rect x="-140" y="-98" width="280" height="58" rx="22"/><path d="M0 -98V120"/>
    <path d="M0 -98C-30 -170 -118 -160 -100 -118C-88 -92 -30 -96 0 -98Z"/><path d="M0 -98C30 -170 118 -160 100 -118C88 -92 30 -96 0 -98Z"/></g></svg>Wishboxx</div>`;
}

function qr(size, link = T.qrLink) {
  const q = QRCode.create(link, { errorCorrectionLevel: "Q" });
  const n = q.modules.size;
  let d = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!q.modules.get(y, x)) continue;
      let w = 1;
      while (x + w < n && q.modules.get(y, x + w)) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w - 1;
    }
  return `<svg class="qr" width="${size}mm" height="${size}mm" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#000"/></svg>`;
}

const CHIP = {
  laden: ["#f1ebff", "#5b3fb8", "store"],
  ok: ["#e2f6ee", "#11785a", "check"],
  herz: ["#fbe3f2", "#c8378a", "heart"],
};

/** Offene Boxx, aus der die Wünsche herausschauen (Zeichenfläche 93 × 52, skaliert mit k). */
function scene(k) {
  const b = `g${gid++}`;
  const l = `g${gid++}`;
  const pos = [[2, 13.6, -4], [50, 13.6, 4], [26, -1.8, 0]];
  const order = [0, 1, 2];
  const card = (i) => {
    const w = T.wuensche[i];
    const [x, y, r] = pos[i];
    const [bg, fg, ic] = CHIP[w.art];
    return `<div class="wish" style="left:${x}em;top:${y}em;transform:rotate(${r}deg)">
      <span class="thumb">${icon(w.bild, 6 * k, "#a86bff")}</span>
      <span><b>${esc(w.titel)}</b><i style="background:${bg};color:${fg}">${icon(ic, 2.5 * k, fg, 2.2)}${esc(w.marke)}</i></span></div>`;
  };
  return `<div class="scene" style="font-size:${k}mm">${order.map(card).join("")}
    <svg style="left:0;top:0" width="${93 * k}mm" height="${52 * k}mm" viewBox="0 0 93 52"><defs>${grad(b)}${grad(l)}</defs>
      <rect x="17" y="34" width="59" height="18" rx="4" fill="url(#${b})"/>
      <rect x="13" y="27" width="67" height="9.5" rx="3.2" fill="url(#${l})" stroke="#fff" stroke-width=".9"/>
      <path d="M46.5 36.5V52" stroke="#fff" stroke-width="3.2"/><path d="M46.5 27.5V36" stroke="#fff" stroke-width="3.2"/>
    </svg></div>`;
}

const steps = (cls) => `<div class="steps ${cls}">${T.schritte.map((s) =>
  `<div><span class="bubble">${icon(s.icon, cls === "row" ? 7 : 5.2, "#c8378a")}</span><p><b>${esc(s.titel)}</b>${cls === "row" ? "" : esc(s.text)}</p></div>`).join("")}</div>`;

function checklist() {
  return `<ul>${T.liste.map((c) => {
    const id = `g${gid++}`;
    return `<li><svg width="4.6mm" height="4.6mm" viewBox="0 0 24 24"><defs>${grad(id)}</defs><circle cx="12" cy="12" r="12" fill="url(#${id})"/>
      <path d="M17.5 8.2L10.3 15.6 6.7 12" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(c)}</li>`;
  }).join("")}</ul>`;
}

const imprint = `<p class="imprint">${esc(T.impressum)}</p>`;

function a6() {
  return `<section class="page a6">${logo(8)}
      <h1>${esc(T.spruch[0])}</h1>${gradText(T.spruch[1], 9.4, 95)}
      <p class="sub">${esc(T.unterzeile)}</p>
      ${scene(0.98)}
      <div class="card qrcard">${qr(29)}<div><h2>${esc(T.qrTitel)}</h2><p>${esc(T.qrText)}</p><p class="dom">${esc(T.domain)}</p></div></div>
    </section>
    <section class="page a6 back"><h2 class="big">${esc(T.listeTitel[0])}</h2>${gradText(T.listeTitel[1], 6.6, 95)}
      <div class="card">${checklist()}</div>
      <h2 class="mid">${esc(T.schritteTitel)}</h2>${steps("col")}
      <p class="shop">${icon("store", 6, "#5b3fb8")}<span>${esc(T.ladenHinweis)}</span></p>
      <p class="cta">${esc(T.rueckseiteAufruf)} <b>${esc(T.domain)}</b></p>${imprint}
    </section>`;
}

function a5() {
  return `<section class="page a5">${logo(11)}
      <h1>${esc(T.spruch[0])}</h1>${gradText(T.spruch[1], 13.4, 134)}
      <p class="sub">${esc(T.unterzeile)}</p>
      ${scene(1.02)}
      ${steps("row")}
      <div class="card qrcard">${qr(42)}<div><h2>${esc(T.qrTitel)}</h2><p>${esc(T.qrText)}</p><p class="dom">${esc(T.domain)}</p></div></div>
      ${imprint}
    </section>`;
}

/** Kleine Boxx mit Bildkacheln, für den 7-×-7-Flyer (Zeichenfläche 60 × 34 mm). */
function miniScene() {
  const b = `g${gid++}`;
  const tile = (n, x, y, r) => `<span class="tile" style="left:${x}mm;top:${y}mm;transform:rotate(${r}deg)">${icon(n, 8, "#a86bff")}</span>`;
  return `<div class="mscene">${tile("puzzle", 9.5, 2.6, -9)}${tile("kreide", 37.5, 2.6, 9)}${tile("buch", 23.5, -1, 0)}
    <svg width="60mm" height="34mm" viewBox="0 0 60 34"><defs>${grad(b)}</defs>
      <rect x="10" y="20" width="40" height="20" fill="url(#${b})"/>
      <rect x="7" y="14.5" width="46" height="7" rx="2.4" fill="url(#${b})" stroke="#fff" stroke-width=".7"/>
      <path d="M30 14.8V21.2M30 21.2V40" stroke="#fff" stroke-width="2.4"/></svg></div>`;
}

function mini() {
  const M = T.mini;
  return `<section class="page mini">${logo(6)}<h1>${esc(M.vorne[0])}</h1>${gradText(M.vorne[1], 8.6, 64)}${miniScene()}</section>
    <section class="page mini"><h2>${esc(M.hinten[0])}</h2>${gradText(M.hinten[1], 5.4, 64)}
      <div class="card mrow">${qr(27, M.qrLink)}<div><p>${esc(M.text)}</p><p class="go">${esc(M.aufruf)}</p></div></div>
      <p class="dom">${esc(T.domain)}</p>${imprint}</section>`;
}

const css = (w, h) => `
  @font-face{font-family:BoxxRund;font-weight:700;src:${font("boxx-rund-700.woff2")}}
  @font-face{font-family:Outfit;font-weight:400;src:${font("outfit-400.woff2")}}
  @font-face{font-family:Outfit;font-weight:600;src:${font("outfit-600.woff2")}}
  @page{size:${w + 2 * BLEED}mm ${h + 2 * BLEED}mm;margin:0}
  *{box-sizing:border-box;margin:0;padding:0}
  html{-webkit-print-color-adjust:exact}
  body{font-family:Outfit;color:#2a2140;font-synthesis:none}
  svg{display:block;flex:none}
  .page{position:relative;width:${w + 2 * BLEED}mm;height:${h + 2 * BLEED}mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;align-items:center;
    text-align:center;background:linear-gradient(160deg,#fde7f4 0%,#f1ebff 45%,#ddf2ff 100%)}
  .page:last-child{break-after:auto}
  h1,h2,.logo,.dom{font-family:BoxxRund;font-weight:700}
  b{font-weight:600}
  .logo{display:flex;align-items:center;gap:.35em}
  .gt{overflow:visible}
  .card{background:#fff;border-radius:6mm}
  .sub,.qrcard h2,.col p{text-wrap:balance}
  .scene{position:relative;width:93em;height:52em;flex:none;text-align:left}
  .scene>svg{position:absolute}
  .wish{position:absolute;display:flex;align-items:center;gap:2em;width:41em;height:14em;padding:0 2em;background:#fff;border:.35em solid #ebe4f5;border-radius:4em}
  .wish .thumb{width:10em;height:10em;border-radius:2.6em;background:#f1ebff;display:flex;align-items:center;justify-content:center;flex:none}
  .wish b{display:block;font-size:3em;white-space:nowrap}
  .wish i{display:inline-flex;align-items:center;gap:.4em;font-style:normal;font-weight:600;font-size:2.5em;border-radius:2em;padding:.2em .7em;margin-top:.35em;white-space:nowrap}
  .bubble{display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fbe3f2;flex:none}
  .steps b{display:block}
  ul{list-style:none;text-align:left}
  li{display:flex;align-items:center;gap:2.4mm;font-weight:600}
  .qrcard{display:flex;align-items:center;text-align:left}
  .dom{color:#5b3fb8}
  .imprint{position:absolute;left:0;right:0;color:#000;font-size:6pt}

  .a6{padding:${BLEED + 7}mm ${BLEED + 5}mm}
  .a6 h1{font-size:9.2mm;line-height:1.15;margin-top:4.5mm;letter-spacing:-.02em;white-space:nowrap}
  .a6 .sub{font-size:10pt;line-height:1.35;margin:1mm 0 2.5mm;max-width:88mm}
  .a6 .qrcard{position:absolute;bottom:${BLEED + 6}mm;left:${BLEED + 6}mm;right:${BLEED + 6}mm;padding:4mm;gap:5mm}
  .a6 .qrcard h2{font-size:12.5pt;line-height:1.2}
  .a6 .qrcard p{font-size:10pt;line-height:1.3;margin-top:1.5mm}
  .a6 .qrcard .dom{font-size:12pt;margin-top:2mm}
  .a6 .big{font-size:6.6mm;line-height:1.2}
  .a6 .card{padding:4mm 5mm;margin-top:2mm;width:93mm}
  .a6 li{font-size:9.8pt;padding:.85mm 0}
  .a6 .mid{font-size:13pt;margin:4mm 0 2mm}
  .col{width:89mm;text-align:left}
  .col>div{display:flex;gap:3mm;align-items:center;margin-bottom:1.8mm}
  .col .bubble{width:9mm;height:9mm}
  .col p{font-size:9pt;line-height:1.3}.col b{font-size:10pt}
  .shop{display:flex;gap:3mm;align-items:center;text-align:left;font-size:9pt;line-height:1.3;width:93mm;background:#f1ebff;border:.35mm solid #fff;border-radius:4.5mm;padding:2.5mm 4mm;margin-top:1.5mm}
  .cta{font-size:9pt;margin-top:3mm}.cta b{color:#5b3fb8}
  .a6 .imprint{bottom:${BLEED + 5}mm}

  .a5{padding:${BLEED + 9}mm ${BLEED + 7}mm}
  .a5 h1{font-size:13.2mm;line-height:1.15;margin-top:5mm;letter-spacing:-.02em;white-space:nowrap}
  .a5 .sub{font-size:13.5pt;line-height:1.35;margin:1.5mm 0 3mm;max-width:118mm}
  .row{display:flex;justify-content:space-between;margin-top:4mm;width:130mm}
  .row>div{display:flex;align-items:center;gap:2.2mm}
  .row .bubble{width:11mm;height:11mm}
  .row b{font-size:12.5pt}
  .a5 .qrcard{position:absolute;bottom:${BLEED + 11}mm;left:${BLEED + 9}mm;right:${BLEED + 9}mm;padding:5mm;gap:7mm}
  .a5 .qrcard h2{font-size:19pt;line-height:1.2}
  .a5 .qrcard p{font-size:14pt;line-height:1.3;margin-top:2.5mm}
  .a5 .qrcard .dom{font-size:19pt;margin-top:3.5mm}
  .mini{padding:${BLEED + 6}mm ${BLEED + 3}mm 0}
  .mini h1{font-size:8.6mm;line-height:1.15;margin-top:3.5mm;letter-spacing:-.02em}
  .mini h2{font-size:5.4mm;line-height:1.2}
  .mscene{position:absolute;left:${BLEED + 5}mm;bottom:0;width:60mm;height:34mm}
  .mscene>svg{position:absolute;left:0;top:0}
  .tile{position:absolute;width:13mm;height:13mm;border-radius:3.4mm;background:#fff;border:.35mm solid #ebe4f5;display:flex;align-items:center;justify-content:center}
  .mrow{display:flex;align-items:center;gap:3mm;text-align:left;width:62mm;padding:3mm;margin-top:1.5mm;border-radius:4.5mm}
  .mrow p{font-size:8pt;line-height:1.3}.mrow .go{font-weight:600;margin-top:1.5mm}
  .mini .dom{font-size:11pt;margin-top:1.8mm}
  .mini .imprint{bottom:${BLEED + 3.5}mm;font-size:5pt}
  .a5 .imprint{bottom:${BLEED + 5}mm;font-size:6.5pt}
`;

const byRgb = Object.entries(COLORS).map(([h, c]) => [[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), c.map((v) => v / 100)]);
function cmyk(rgb) {
  const hit = byRgb.find(([k]) => k.every((v, i) => Math.abs(v - rgb[i]) < 0.004));
  if (!hit) throw new Error(`Farbe ohne Druckwert: ${rgb.map((v) => Math.round(v * 255))} – bitte in COLORS ergänzen`);
  return hit[1];
}

/** Bildschirmfarben gegen Druckfarben tauschen, Endformat und Beschnitt eintragen. */
async function toPrint(bytes, w, h, title) {
  const pdf = await PDFDocument.load(bytes);
  const ctx = pdf.context;
  const fnColors = (fn) => {
    fn = ctx.lookup(fn);
    const d = fn instanceof PDFDict ? fn : fn.dict;
    const type = d.lookup(PDFName.of("FunctionType")).asNumber();
    if (type === 3) return d.lookup(PDFName.of("Functions")).asArray().forEach(fnColors);
    if (type !== 2) throw new Error(`Farbverlauf-Typ ${type} nicht unterstützt`);
    for (const k of ["C0", "C1"]) {
      const a = d.lookup(PDFName.of(k)).asArray().map((n) => n.asNumber());
      if (a.length === 3) d.set(PDFName.of(k), ctx.obj(cmyk(a)));
    }
  };
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    const dict = obj instanceof PDFRawStream ? obj.dict : obj instanceof PDFDict ? obj : null;
    if (!dict) continue;
    const shading = dict.has(PDFName.of("ShadingType")) ? dict : dict.has(PDFName.of("Shading")) ? dict.lookup(PDFName.of("Shading")) : null;
    if (shading instanceof PDFDict && shading.has(PDFName.of("ShadingType"))) {
      fnColors(shading.get(PDFName.of("Function")));
      shading.set(PDFName.of("ColorSpace"), PDFName.of("DeviceCMYK"));
    }
    const isForm = dict.get(PDFName.of("Subtype")) === PDFName.of("Form");
    const isPage = pdf.getPages().some((p) => {
      const c = p.node.get(PDFName.of("Contents"));
      return c === ref || (c instanceof PDFArray && c.asArray().includes(ref));
    });
    if (obj instanceof PDFRawStream && (isForm || isPage)) {
      const src = Buffer.from(decodePDFRawStream(obj).decode()).toString("latin1");
      const out = src.replace(/(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (rg|RG)\b/g, (_, r, g, b, op) => `${cmyk([+r, +g, +b]).join(" ")} ${op === "rg" ? "k" : "K"}`);
      const neu = ctx.flateStream(Buffer.from(out, "latin1"));
      for (const [k, v] of dict.entries()) if (!["/Filter", "/Length"].includes(k.toString())) neu.dict.set(k, v);
      ctx.assign(ref, neu);
    }
  }
  for (const p of pdf.getPages()) {
    const W = (w + 2 * BLEED) * MM, H = (h + 2 * BLEED) * MM, top = p.getHeight();
    p.setMediaBox(0, top - H, W, H);
    p.setCropBox(0, top - H, W, H);
    p.setBleedBox(0, top - H, W, H);
    p.setTrimBox(BLEED * MM, top - H + BLEED * MM, w * MM, h * MM);
  }
  pdf.catalog.set(PDFName.of("OutputIntents"), ctx.obj([{ Type: "OutputIntent", S: "GTS_PDFX",
    OutputConditionIdentifier: PDFString.of("FOGRA39"), RegistryName: PDFString.of("http://www.color.org") }]));
  pdf.setTitle(title);
  pdf.setProducer("Wishboxx");
  return pdf.save({ useObjectStreams: false });
}

function check(file, pages, w, h, link, qrPage) {
  const info = execFileSync("pdfinfo", ["-box", file]).toString();
  if (+info.match(/Pages:\s+(\d+)/)[1] !== pages) throw new Error(`${file}: falsche Seitenzahl`);
  const [, tx1, ty1, tx2, ty2] = info.match(/TrimBox:\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/).map(Number);
  if (Math.abs((tx2 - tx1) / MM - w) > 0.1 || Math.abs((ty2 - ty1) / MM - h) > 0.1) throw new Error(`${file}: Endformat stimmt nicht`);
  const fonts = execFileSync("pdffonts", [file]).toString();
  for (const line of fonts.trim().split("\n").slice(2)) if (!/ yes yes (yes|no ) /.test(line)) throw new Error(`Schrift nicht eingebettet: ${line}`);
  const raw = fs.readFileSync(file).toString("latin1");
  if (raw.includes("/DeviceRGB") || /\/Subtype\s*\/Image/.test(raw)) throw new Error(`${file}: enthält noch Bildschirmfarben oder Pixelbilder`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyer-"));
  execFileSync("pdftoppm", ["-r", "200", "-f", String(qrPage), "-l", String(qrPage), "-png", "-singlefile", file, path.join(tmp, "p")]);
  const img = PNG.sync.read(fs.readFileSync(path.join(tmp, "p.png")));
  fs.rmSync(tmp, { recursive: true });
  const code = jsQR(new Uint8ClampedArray(img.data), img.width, img.height);
  if (code?.data !== link) throw new Error(`${file}: QR-Code liest „${code?.data}“`);
  console.log(`${path.basename(file)}: ${pages} Seite(n), Endformat ${w} × ${h} mm, Schriften eingebettet, QR-Code führt zu ${code.data}`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, body, pages, w, h, title, link = T.qrLink, qrPage = 1] of [
    ["wishboxx-flyer-a6", a6(), 2, 105, 148, "Wishboxx Flyer A6"],
    ["wishboxx-aufsteller-a5", a5(), 1, 148, 210, "Wishboxx Aufsteller A5"],
    ["wishboxx-mini-7x7", mini(), 2, 70, 70, "Wishboxx Mini-Flyer 7 × 7 cm", T.mini.qrLink, 2],
  ]) {
    const page = await browser.newPage();
    await page.setContent(`<!doctype html><html lang="de"><meta charset="utf-8"><title>${title}</title><style>${css(w, h)}</style><body>${body}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const file = path.join(OUT, `${name}.pdf`);
    fs.writeFileSync(file, await toPrint(pdf, w, h, title));
    check(file, pages, w, h, link, qrPage);
  }
  await browser.close();
  if (T.impressum.includes("PLATZHALTER")) console.log("Achtung: Das Impressum ist noch ein Platzhalter. So nicht drucken.");
})().catch((e) => { console.error(e.message); process.exit(1); });
