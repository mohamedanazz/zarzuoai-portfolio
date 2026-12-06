import * as THREE from "three";

/**
 * Procedural canvas textures for the ZarzuoAI mascot.
 * Everything is drawn at runtime: no image downloads, crisp at any DPR,
 * and the face can be redrawn for expressions.
 */

export const CYAN = "#3fe0ff";
const CYAN_DIM = "rgba(63,224,255,0.07)";

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Cuts horizontal gaps through whatever is drawn on `ctx` — the reference's LED "scanline" look. */
function cutScanlines(ctx: CanvasRenderingContext2D, w: number, h: number, pitch: number, gap: number) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (let y = 0; y < h; y += pitch) ctx.fillRect(0, y, w, gap);
  ctx.restore();
}

/** Composites a feature layer onto a black screen with a soft glow pass. */
function glowComposite(ctx: CanvasRenderingContext2D, layer: HTMLCanvasElement, alpha = 1, blur = 10) {
  ctx.save();
  ctx.globalAlpha = 0.85 * alpha;
  ctx.filter = `blur(${blur}px)`;
  ctx.drawImage(layer, 0, 0);
  ctx.filter = "none";
  ctx.globalAlpha = alpha;
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

function screenBase(ctx: CanvasRenderingContext2D, w: number, h: number, pitch = 5) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = CYAN_DIM;
  for (let y = 0; y < h; y += pitch) ctx.fillRect(0, y, w, 1);
}

/* ───────────────────────────── Face ───────────────────────────── */

export type Expression = "idle" | "attentive" | "happy";
export type FaceState = {
  expression: Expression;
  /** -1..1 gaze offset */
  lookX: number;
  lookY: number;
  /** 0 = open, 1 = closed */
  blink: number;
  /** 0..1 power-on progress */
  boot: number;
};

export function createFaceTexture() {
  const W = 512;
  const H = 304;
  const canvas = makeCanvas(W, H);
  const layer = makeCanvas(W, H);
  const ctx = canvas.getContext("2d")!;
  const lctx = layer.getContext("2d")!;
  const texture = toTexture(canvas);

  let lastKey = "";

  function draw(s: FaceState) {
    // Quantise so we only re-upload the texture when something visibly changed.
    const key = `${s.expression}|${Math.round(s.lookX * 12)}|${Math.round(s.lookY * 12)}|${Math.round(s.blink * 8)}|${Math.round(s.boot * 20)}`;
    if (key === lastKey) return false;
    lastKey = key;

    lctx.clearRect(0, 0, W, H);
    lctx.fillStyle = CYAN;
    lctx.strokeStyle = CYAN;

    const cx = W / 2 + s.lookX * 26;
    const cy = 122 + s.lookY * 16;
    const gap = 96;
    const big = s.expression === "attentive" ? 1.12 : 1;

    for (const side of [-1, 1]) {
      const ex = cx + side * gap;
      if (s.expression === "happy") {
        lctx.lineWidth = 17;
        lctx.lineCap = "round";
        lctx.beginPath();
        lctx.arc(ex, cy + 20, 34, Math.PI * 1.12, Math.PI * 1.88);
        lctx.stroke();
      } else {
        const ew = 66 * big;
        const eh = Math.max(8, 80 * big * (1 - s.blink));
        roundRect(lctx, ex - ew / 2, cy - eh / 2, ew, eh, 26);
        lctx.fill();
      }
    }

    // Mouth: a wide U-shaped band, like the reference's LED smile.
    const smile = s.expression === "happy" ? 1.15 : s.expression === "attentive" ? 0.9 : 1;
    const my = 196 + s.lookY * 10;
    lctx.lineCap = "round";
    lctx.lineWidth = 22;
    lctx.beginPath();
    lctx.moveTo(cx - 92 * smile, my);
    lctx.quadraticCurveTo(cx, my + 66 * smile, cx + 92 * smile, my);
    lctx.stroke();

    cutScanlines(lctx, W, H, 8, 3);

    screenBase(ctx, W, H);
    glowComposite(ctx, layer, s.boot, 12);

    // Boot sweep line.
    if (s.boot > 0 && s.boot < 1) {
      ctx.fillStyle = `rgba(140,240,255,${0.7 * (1 - s.boot)})`;
      ctx.fillRect(0, H * s.boot, W, 3);
    }
    texture.needsUpdate = true;
    return true;
  }

  return { texture, draw };
}

/* ───────────────────────────── Torso ───────────────────────────── */

/**
 * Lathe-mapped torso textures. `u` runs around the body (0.5 = front),
 * `v` runs from waist (0) to neck (1) along the profile's arc length.
 */
export function createTorsoTextures(vAt: (y: number) => number) {
  const W = 1024;
  const H = 420;
  const color = makeCanvas(W, H);
  const emissive = makeCanvas(W, H);
  const c = color.getContext("2d")!;
  const e = emissive.getContext("2d")!;
  const layer = makeCanvas(W, H);
  const l = layer.getContext("2d")!;

  // angle (deg from front, + = robot's left / screen right) → px
  const ux = (deg: number) => (0.5 + deg / 360) * W;
  // local torso height → px (canvas y grows downwards, v grows upwards)
  const vy = (y: number) => (1 - vAt(y)) * H;

  // Base shell
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, W, H);
  // Soft vertical shading seams for a machined feel
  c.fillStyle = "rgba(0,0,0,0.05)";
  for (const d of [-118, 118, 180]) c.fillRect(ux(d) - 1, 0, 2, H);

  // Chest/belly split groove
  c.fillStyle = "#6b7179";
  c.fillRect(0, vy(0.62) - 2, W, 4);

  // Belly screen (dark glass)
  const sx0 = ux(-44), sx1 = ux(44), sy0 = vy(0.6), sy1 = vy(0.22);
  c.fillStyle = "#4a5059";
  roundRect(c, sx0 - 6, sy0 - 6, sx1 - sx0 + 12, sy1 - sy0 + 12, 22);
  c.fill();
  c.fillStyle = "#020305";
  roundRect(c, sx0, sy0, sx1 - sx0, sy1 - sy0, 18);
  c.fill();

  // Lower bolts
  c.fillStyle = "#7c838c";
  for (const d of [-30, -10, 10, 30]) {
    c.beginPath();
    c.arc(ux(d), vy(0.12), 6, 0, Math.PI * 2);
    c.fill();
  }

  // Chest panels (outlined in the colour map, glowing in the emissive map)
  e.fillStyle = "#000";
  e.fillRect(0, 0, W, H);
  // faint scanlines on the belly screen
  e.save();
  roundRect(e, sx0, sy0, sx1 - sx0, sy1 - sy0, 18);
  e.clip();
  e.fillStyle = "rgba(63,224,255,0.09)";
  for (let y = sy0; y < sy1; y += 5) e.fillRect(sx0, y, sx1 - sx0, 1);
  e.restore();

  l.clearRect(0, 0, W, H);
  l.fillStyle = CYAN;
  l.strokeStyle = CYAN;

  for (const side of [-1, 1]) {
    // Shoulder-adjacent circuit panel: an angular plate with an inner trace.
    const a0 = side * 14, a1 = side * 40;
    const x0 = Math.min(ux(a0), ux(a1));
    const x1 = Math.max(ux(a0), ux(a1));
    const y0 = vy(0.86), y1 = vy(0.67);
    c.fillStyle = "#59606a";
    roundRect(c, x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10, 16);
    c.fill();
    l.lineWidth = 7;
    roundRect(l, x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 12);
    l.stroke();
    l.lineWidth = 5;
    l.beginPath();
    const inner = side > 0 ? x0 + 18 : x1 - 18;
    l.moveTo(inner, y0 + 16);
    l.lineTo(inner, y1 - 18);
    l.lineTo(inner + side * (x1 - x0) * 0.45, y1 - 18);
    l.stroke();

    // Side bars on the belly screen
    for (let i = 0; i < 4; i++) {
      const bx = side > 0 ? ux(18) : ux(-38);
      const by = vy(0.5) + i * ((vy(0.3) - vy(0.5)) / 3.2);
      l.fillRect(bx, by, ux(38) - ux(18), 8);
    }
  }

  // Centre glyph: the ZarzuoAI "Z-path" in LED form.
  const gx = ux(0), gy = (vy(0.58) + vy(0.24)) / 2;
  const gs = 30;
  l.lineWidth = 9;
  l.lineCap = "round";
  l.lineJoin = "round";
  l.beginPath();
  l.moveTo(gx - gs, gy - gs * 0.75);
  l.lineTo(gx + gs, gy - gs * 0.75);
  l.lineTo(gx - gs, gy + gs * 0.75);
  l.lineTo(gx + gs, gy + gs * 0.75);
  l.stroke();
  for (const [dx, dy] of [[-1, -0.75], [1, -0.75], [-1, 0.75], [1, 0.75]]) {
    l.beginPath();
    l.arc(gx + dx * gs, gy + dy * gs, 8, 0, Math.PI * 2);
    l.fill();
  }

  cutScanlines(l, W, H, 6, 2);
  glowComposite(e, layer, 1, 8);

  return { map: toTexture(color), emissiveMap: toTexture(emissive) };
}

/* ─────────────────────── Limb panels (gauntlets / shins) ─────────────────────── */

/** A lathe-mapped limb texture with one glowing panel at the front (u = 0.5). */
export function createLimbTextures(kind: "forearm" | "shin") {
  const W = 512;
  const H = 256;
  const color = makeCanvas(W, H);
  const emissive = makeCanvas(W, H);
  const c = color.getContext("2d")!;
  const e = emissive.getContext("2d")!;
  const layer = makeCanvas(W, H);
  const l = layer.getContext("2d")!;

  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, W, H);
  e.fillStyle = "#000";
  e.fillRect(0, 0, W, H);

  const cx = W / 2;
  const pw = kind === "forearm" ? 64 : 92;
  const py0 = kind === "forearm" ? 56 : 120;
  const py1 = kind === "forearm" ? 200 : 214;

  c.fillStyle = "#59606a";
  roundRect(c, cx - pw / 2 - 5, py0 - 5, pw + 10, py1 - py0 + 10, 18);
  c.fill();
  // trim rings
  c.fillStyle = "#8a9099";
  c.fillRect(0, kind === "forearm" ? 18 : 8, W, 5);
  c.fillRect(0, H - (kind === "forearm" ? 22 : 12), W, 5);

  l.strokeStyle = CYAN;
  l.fillStyle = CYAN;
  l.lineWidth = 6;
  roundRect(l, cx - pw / 2 + 4, py0 + 4, pw - 8, py1 - py0 - 8, 14);
  l.stroke();
  l.lineWidth = 5;
  l.beginPath();
  l.moveTo(cx - pw * 0.15, py0 + 20);
  l.lineTo(cx - pw * 0.15, py1 - 26);
  l.lineTo(cx + pw * 0.2, py1 - 26);
  l.stroke();
  cutScanlines(l, W, H, 6, 2);
  glowComposite(e, layer, 1, 6);

  return { map: toTexture(color), emissiveMap: toTexture(emissive) };
}

/* ───────────────────────────── Knee disc ───────────────────────────── */

export function createKneeTexture() {
  const S = 128;
  const canvas = makeCanvas(S, S);
  const layer = makeCanvas(S, S);
  const ctx = canvas.getContext("2d")!;
  const l = layer.getContext("2d")!;
  screenBase(ctx, S, S, 4);
  l.strokeStyle = CYAN;
  l.fillStyle = CYAN;
  l.lineWidth = 9;
  l.beginPath();
  l.arc(S / 2, S / 2, S / 2 - 10, 0, Math.PI * 2);
  l.stroke();
  for (let i = -2; i <= 2; i++) l.fillRect(S / 2 + i * 13 - 3.5, S / 2 - 24 + Math.abs(i) * 6, 7, 48 - Math.abs(i) * 12);
  glowComposite(ctx, layer, 1, 4);
  return toTexture(canvas);
}
