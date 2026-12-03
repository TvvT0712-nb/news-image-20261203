// news-image-20261203 — "Sum up 3 December 2026 in one image".
// A one-page newspaper front page drawn entirely in code: a masthead naming
// Thursday 3 December 2026 and six panels, one per top story of the day, each
// with a drawn pictogram, a headline and a short factual sub-line.
// Node 22+, standard library only. No network, no randomness, no time:
// the same input always produces the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

// ---------------------------------------------------------------------------
// Colour helpers: colours are [r, g, b] triples.
// ---------------------------------------------------------------------------

type RGB = [number, number, number];

const PAPER: RGB = [246, 241, 229];
const CARD: RGB = [255, 253, 246];
const INK: RGB = [25, 25, 35];
const MUTED: RGB = [74, 74, 84];
const NAVY: RGB = [22, 33, 62];
const NAVY2: RGB = [15, 27, 51];
const RED: RGB = [179, 39, 30];
const DARKRED: RGB = [140, 22, 33];
const GOLD: RGB = [201, 162, 39];
const TEAL: RGB = [15, 118, 110];
const BLUE: RGB = [29, 78, 216];
const ORANGE: RGB = [234, 88, 12];
const SKY: RGB = [191, 227, 236];
const SEA: RGB = [30, 111, 142];
const CREAM: RGB = [243, 226, 179];
const SAFFRON: RGB = [253, 232, 200];
const GREY: RGB = [148, 163, 184];
const WHITE: RGB = [255, 255, 255];

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 bits, '1' = ink.
// All copy in the image is set in capitals, so only capitals, digits and
// punctuation are needed.
// ---------------------------------------------------------------------------

const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '\u2022': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
};

// ---------------------------------------------------------------------------
// Canvas: an RGB raster with filled shapes, lines, polygons and bitmap text.
// ---------------------------------------------------------------------------

class Canvas {
  readonly width: number;
  readonly height: number;
  private readonly px: Uint8Array;

  constructor(width: number, height: number, bg: RGB) {
    this.width = width;
    this.height = height;
    this.px = new Uint8Array(width * height * 3);
    for (let i = 0; i < width * height; i++) {
      this.px[i * 3] = bg[0];
      this.px[i * 3 + 1] = bg[1];
      this.px[i * 3 + 2] = bg[2];
    }
  }

  // Raw RGB pixels, row-major, no padding.
  pixels(): Uint8Array {
    return this.px;
  }

  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.width, Math.ceil(x + w));
    const y1 = Math.min(this.height, Math.ceil(y + h));
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const i = (yy * this.width + xx) * 3;
        this.px[i] = c[0];
        this.px[i + 1] = c[1];
        this.px[i + 2] = c[2];
      }
    }
  }

  frameRect(x: number, y: number, w: number, h: number, c: RGB, t: number): void {
    this.fillRect(x, y, w, t, c);
    this.fillRect(x, y + h - t, w, t, c);
    this.fillRect(x, y, t, h, c);
    this.fillRect(x + w - t, y, t, h, c);
  }

  fillCircle(cx: number, cy: number, r: number, c: RGB): void {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r2) this.set(x, y, c);
      }
    }
  }

  ring(cx: number, cy: number, r: number, t: number, c: RGB): void {
    const rOut = r * r;
    const rIn = (r - t) * (r - t);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= rOut && d2 >= rIn) this.set(x, y, c);
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: RGB, w = 1): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (dx * i) / steps);
      const y = Math.round(y0 + (dy * i) / steps);
      if (w <= 1) this.set(x, y, c);
      else this.fillCircle(x, y, Math.floor(w / 2), c);
    }
  }

  // Filled polygon (scanline fill; vertices as [x, y] pairs).
  polygon(points: Array<[number, number]>, c: RGB): void {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of points) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[i]!;
        const [x1, y1] = points[(i + 1) % points.length]!;
        if (y0 === y1) continue;
        const lo = Math.min(y0, y1);
        const hi = Math.max(y0, y1);
        if (y < lo || y >= hi) continue;
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]!); x <= Math.floor(xs[k + 1]!); x++) this.set(x, y, c);
      }
    }
  }

  // Filled starburst (explosion): alternating outer/inner radius spikes.
  starburst(cx: number, cy: number, rOut: number, rIn: number, spikes: number, c: RGB): void {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = (Math.PI * i) / spikes - Math.PI / 2;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    this.polygon(pts, c);
  }

  // Filled upper half-disc (dome): centre (cx, cy) is the flat base centre.
  dome(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = Math.floor(cy - r); y <= cy; y++) {
      const dy = cy - y;
      const half = Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) this.set(x, y, c);
    }
  }

  // ---- text ---------------------------------------------------------------

  textWidth(s: string, scale: number): number {
    if (s.length === 0) return 0;
    return s.length * 6 * scale - scale;
  }

  drawGlyph(ch: string, x: number, y: number, scale: number, c: RGB): void {
    const g = FONT[ch];
    if (!g) return;
    for (let row = 0; row < 7; row++) {
      const bits = g[row]!;
      for (let col = 0; col < 5; col++) {
        if (bits[col] === '1') this.fillRect(x + col * scale, y + row * scale, scale, scale, c);
      }
    }
  }

  // Draws left-aligned text starting at x; returns the width drawn.
  drawText(s: string, x: number, y: number, scale: number, c: RGB): number {
    let cx = x;
    for (const ch of s) {
      this.drawGlyph(ch, cx, y, scale, c);
      cx += 6 * scale;
    }
    return cx - x - scale;
  }

  drawTextCentred(s: string, cx: number, y: number, scale: number, c: RGB): void {
    this.drawText(s, cx - Math.floor(this.textWidth(s, scale) / 2), y, scale, c);
  }

  // Word-wrap a string to lines no wider than maxWidth at the given scale.
  wrap(s: string, maxWidth: number, scale: number): string[] {
    const words = s.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur === '' ? w : cur + ' ' + w;
      if (this.textWidth(next, scale) <= maxWidth || cur === '') cur = next;
      else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur !== '') lines.push(cur);
    return lines;
  }

  // Draw wrapped lines centred on cx; returns the y after the last line.
  drawWrappedCentred(s: string, cx: number, y: number, maxWidth: number, scale: number, lineH: number, c: RGB): number {
    const lines = this.wrap(s, maxWidth, scale);
    let yy = y;
    for (const line of lines) {
      this.drawTextCentred(line, cx, yy, scale, c);
      yy += lineH;
    }
    return yy;
  }
}

// ---------------------------------------------------------------------------
// PNG encoder (8-bit RGB, no interlace). Deterministic: fixed filter 0 and
// a fixed zlib level, so identical pixels always give identical bytes.
// ---------------------------------------------------------------------------

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(cv: Canvas): Buffer {
  const src = cv.pixels();
  const raw = Buffer.alloc((cv.width * 3 + 1) * cv.height);
  for (let y = 0; y < cv.height; y++) {
    const rowStart = y * (cv.width * 3 + 1);
    raw[rowStart] = 0; // filter: none
    raw.set(src.subarray(y * cv.width * 3, (y + 1) * cv.width * 3), rowStart + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.width, 0);
  ihdr.writeUInt32BE(cv.height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// The picture: a newspaper front page, 1024 x 1024.
// Masthead names the day; six panels, one per top story of 3 December 2026.
// ---------------------------------------------------------------------------

const W = 1024;
const H = 1024;

interface Story {
  tag: string; // region / beat chip
  accent: RGB; // panel top bar colour
  bg: RGB; // pictogram background
  headline: string;
  sub: string;
  draw: (cv: Canvas, x: number, y: number, w: number, h: number) => void;
}

// -- Pictogram 1: Kim in Beijing. A red train under the Chinese and
//    North Korean flags. -----------------------------------------------
function drawTrain(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, CREAM);
  // Flag poles and flags.
  cv.fillRect(x + 62, y + 14, 4, 62, INK);
  cv.fillRect(x + 62, y + 14, 46, 28, RED);
  cv.fillCircle(x + 74, y + 28, 5, GOLD);
  cv.fillCircle(x + 88, y + 22, 2, GOLD);
  cv.fillCircle(x + 96, y + 28, 2, GOLD);
  cv.fillCircle(x + 88, y + 34, 2, GOLD);
  cv.fillRect(x + 196, y + 14, 4, 62, INK);
  cv.fillRect(x + 200, y + 14, 46, 28, BLUE);
  cv.fillRect(x + 200, y + 21, 46, 14, WHITE);
  cv.fillRect(x + 200, y + 24, 46, 8, RED);
  cv.fillCircle(x + 223, y + 28, 6, RED);
  // Train body.
  const ty = y + 96;
  cv.fillRect(x + 34, ty, 230, 58, DARKRED);
  cv.fillRect(x + 34, ty, 230, 10, RED);
  for (let i = 0; i < 4; i++) cv.fillRect(x + 52 + i * 52, ty + 18, 36, 22, [255, 244, 200]);
  cv.fillCircle(x + 256, ty + 44, 6, GOLD);
  // Wheels and track.
  cv.fillCircle(x + 74, ty + 62, 9, INK);
  cv.fillCircle(x + 150, ty + 62, 9, INK);
  cv.fillCircle(x + 226, ty + 62, 9, INK);
  cv.fillRect(x + 20, ty + 74, 258, 4, INK);
  cv.fillRect(x + 20, ty + 84, 258, 4, INK);
  for (let i = 0; i < 9; i++) cv.fillRect(x + 30 + i * 28, ty + 74, 6, 14, INK);
}

// -- Pictogram 2: Kyiv under fire. A dark skyline, a blast, smoke. ------
function drawKyiv(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, [223, 230, 238]);
  // Blast top right.
  cv.starburst(x + 226, y + 52, 52, 26, 9, ORANGE);
  cv.starburst(x + 226, y + 52, 34, 16, 9, GOLD);
  cv.fillCircle(x + 226, y + 52, 12, [255, 244, 200]);
  // Smoke.
  cv.fillCircle(x + 168, y + 44, 14, GREY);
  cv.fillCircle(x + 186, y + 30, 18, [178, 190, 205]);
  cv.fillCircle(x + 204, y + 46, 12, GREY);
  // Skyline.
  const base = y + h;
  cv.fillRect(x + 18, base - 118, 44, 118, NAVY2);
  cv.fillRect(x + 62, base - 88, 34, 88, NAVY);
  cv.fillRect(x + 96, base - 140, 52, 140, NAVY2);
  cv.dome(x + 122, base - 140, 22, NAVY);
  cv.fillRect(x + 148, base - 104, 40, 104, NAVY);
  cv.polygon(
    [
      [x + 188, base - 96],
      [x + 196, base - 150],
      [x + 204, base - 96],
    ],
    NAVY2,
  );
  cv.fillRect(x + 204, base - 78, 46, 78, NAVY);
  cv.fillRect(x + 250, base - 108, 38, 108, NAVY2);
  // Lit windows.
  for (const [wx, wy] of [
    [28, base - 100],
    [44, base - 70],
    [104, base - 120],
    [128, base - 90],
    [158, base - 84],
    [216, base - 60],
    [262, base - 88],
  ] as Array<[number, number]>) {
    cv.fillRect(x + wx, wy, 7, 9, GOLD);
  }
  cv.fillRect(x, base - 8, w, 8, INK);
}

// -- Pictogram 3: the migrant boat off Mauritania. -----------------------
function drawBoat(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, SKY);
  cv.fillCircle(x + 252, y + 34, 22, GOLD);
  // Sea.
  cv.fillRect(x, y + 108, w, h - 108, SEA);
  // Waves: three sine crests.
  for (let row = 0; row < 3; row++) {
    const wy = y + 122 + row * 26;
    for (let xx = 0; xx < w; xx += 2) {
      const yy = wy + Math.round(6 * Math.sin((xx / w) * Math.PI * 3 + row * 1.7));
      cv.fillRect(x + xx, yy, 2, 3, [255, 255, 255]);
    }
  }
  // Boat hull and mast.
  cv.polygon(
    [
      [x + 84, y + 96],
      [x + 216, y + 96],
      [x + 196, y + 128],
      [x + 104, y + 128],
    ],
    [90, 52, 30],
  );
  cv.fillRect(x + 148, y + 44, 5, 54, INK);
  cv.polygon(
    [
      [x + 155, y + 48],
      [x + 155, y + 92],
      [x + 196, y + 92],
    ],
    WHITE,
  );
  // Life ring.
  cv.ring(x + 246, y + 158, 20, 8, ORANGE);
  cv.fillRect(x + 238, y + 150, 16, 4, WHITE);
  cv.fillRect(x + 238, y + 162, 16, 4, WHITE);
}

// -- Pictogram 4: the Epstein files bill. A Capitol dome behind a
//    document with a red seal. -------------------------------------------
function drawBill(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, [232, 228, 216]);
  // Capitol dome.
  cv.fillRect(x + 96, y + 96, 106, 12, [120, 124, 132]);
  cv.dome(x + 149, y + 96, 48, [120, 124, 132]);
  cv.fillRect(x + 146, y + 38, 6, 12, [120, 124, 132]);
  cv.fillCircle(x + 149, y + 36, 5, [120, 124, 132]);
  for (let i = 0; i < 5; i++) cv.fillRect(x + 104 + i * 20, y + 108, 10, 34, [120, 124, 132]);
  cv.fillRect(x + 88, y + 142, 122, 10, [120, 124, 132]);
  // Document.
  cv.fillRect(x + 34, y + 118, 150, 76, WHITE);
  cv.frameRect(x + 34, y + 118, 150, 76, INK, 2);
  cv.fillRect(x + 46, y + 130, 96, 5, INK);
  cv.fillRect(x + 46, y + 142, 126, 4, MUTED);
  cv.fillRect(x + 46, y + 152, 126, 4, MUTED);
  cv.fillRect(x + 46, y + 162, 126, 4, MUTED);
  cv.fillRect(x + 46, y + 172, 70, 4, MUTED);
  // Red seal.
  cv.fillCircle(x + 232, y + 168, 22, RED);
  cv.ring(x + 232, y + 168, 17, 2, WHITE);
  cv.starburst(x + 232, y + 168, 9, 4, 5, GOLD);
}

// -- Pictogram 5: the space weapon test. A satellite on its orbit. ------
function drawSpace(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, NAVY2);
  // Stars (fixed positions).
  for (const [sx, sy, sr] of [
    [30, 26, 2],
    [64, 58, 1],
    [110, 22, 2],
    [150, 70, 1],
    [196, 30, 2],
    [238, 66, 1],
    [272, 24, 2],
    [40, 96, 1],
    [88, 130, 2],
    [262, 120, 1],
    [20, 160, 1],
    [280, 168, 2],
  ] as Array<[number, number, number]>) {
    cv.fillCircle(x + sx, y + sy, sr, WHITE);
  }
  // Dashed orbit ellipse.
  for (let a = 0; a < 360; a += 6) {
    const rad = (a * Math.PI) / 180;
    const ox = x + 149 + 128 * Math.cos(rad);
    const oy = y + 118 + 62 * Math.sin(rad);
    cv.fillCircle(ox, oy, 2, GOLD);
  }
  // Earth arc at the bottom: the top of a large circle, closed off along
  // the picture's bottom edge, so nothing spills past the pictogram.
  {
    const cx = x + 149;
    const cy = y + h + 285;
    const r = 320;
    const pts: Array<[number, number]> = [];
    for (let a = 243; a <= 297; a += 2) {
      const rad = (a * Math.PI) / 180;
      pts.push([cx + r * Math.cos(rad), cy + r * Math.sin(rad)]);
    }
    pts.push([x + w, y + h], [x, y + h]);
    cv.polygon(pts, [37, 99, 235]);
  }
  cv.fillCircle(x + 105, y + h - 16, 14, [34, 139, 90]);
  cv.fillCircle(x + 205, y + h - 8, 10, [34, 139, 90]);
  // Satellite.
  cv.fillRect(x + 122, y + 92, 54, 30, [203, 213, 225]);
  cv.frameRect(x + 122, y + 92, 54, 30, INK, 2);
  cv.fillRect(x + 84, y + 98, 34, 18, BLUE);
  cv.fillRect(x + 180, y + 98, 34, 18, BLUE);
  cv.line(x + 149, y + 92, x + 149, y + 70, GOLD, 3);
  cv.fillCircle(x + 149, y + 68, 4, RED);
  cv.fillCircle(x + 138, y + 107, 5, RED);
}

// -- Pictogram 6: India expands parliament. The parliament building
//    under the tricolour. -------------------------------------------------
function drawParliament(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, SAFFRON);
  // Flag pole and tricolour.
  cv.fillRect(x + 252, y + 18, 4, 84, INK);
  cv.fillRect(x + 256, y + 18, 40, 10, [255, 153, 51]);
  cv.fillRect(x + 256, y + 28, 40, 10, WHITE);
  cv.fillRect(x + 256, y + 38, 40, 10, [19, 136, 8]);
  cv.ring(x + 276, y + 33, 5, 1, NAVY);
  // Building.
  const base = y + h;
  cv.fillRect(x + 34, base - 66, 230, 66, [196, 164, 120]);
  cv.fillRect(x + 108, base - 108, 82, 42, [196, 164, 120]);
  cv.dome(x + 149, base - 108, 38, [140, 110, 70]);
  cv.fillRect(x + 146, base - 152, 6, 12, [140, 110, 70]);
  cv.fillCircle(x + 149, base - 154, 4, [140, 110, 70]);
  // Columns.
  for (let i = 0; i < 6; i++) cv.fillRect(x + 52 + i * 38, base - 58, 12, 58, CARD);
  // Steps.
  cv.fillRect(x + 24, base - 12, 250, 6, INK);
  cv.fillRect(x + 14, base - 6, 270, 6, MUTED);
}

const STORIES: Story[] = [
  {
    tag: 'ASIA',
    accent: RED,
    bg: CREAM,
    headline: 'KIM IN BEIJING',
    sub: "KIM'S FIRST STATE VISIT TO CHINA IN 15 YEARS",
    draw: drawTrain,
  },
  {
    tag: 'EUROPE',
    accent: NAVY,
    bg: [223, 230, 238],
    headline: 'KYIV UNDER FIRE',
    sub: 'RUSSIAN STRIKES HIT KYIV - GERMAN EMBASSY DAMAGED',
    draw: drawKyiv,
  },
  {
    tag: 'AFRICA',
    accent: SEA,
    bg: SKY,
    headline: 'BOAT TOLL RISES',
    sub: '100+ DEAD AS MIGRANT BOAT SINKS OFF MAURITANIA',
    draw: drawBoat,
  },
  {
    tag: 'USA',
    accent: BLUE,
    bg: [232, 228, 216],
    headline: 'EPSTEIN BILL TO TRUMP',
    sub: 'SENATE PASSES BILL UNANIMOUSLY - TRUMP TO DECIDE',
    draw: drawBill,
  },
  {
    tag: 'DEFENCE',
    accent: GOLD,
    bg: NAVY2,
    headline: 'SPACE WEAPON TEST',
    sub: 'PENTAGON - CHINA TESTED A SPACE-BASED WEAPON',
    draw: drawSpace,
  },
  {
    tag: 'INDIA',
    accent: ORANGE,
    bg: SAFFRON,
    headline: 'INDIA EXPANDS PARLIAMENT',
    sub: 'LOK SABHA VOTES 850 SEATS, 33% FOR WOMEN',
    draw: drawParliament,
  },
];

function drawMasthead(cv: Canvas): void {
  cv.fillRect(0, 0, W, 150, NAVY);
  cv.drawTextCentred('THE WORLD IN ONE PICTURE', W / 2, 16, 2, GOLD);
  cv.drawTextCentred('3 DECEMBER 2026', W / 2, 44, 8, WHITE);
  cv.fillRect(232, 116, 560, 3, GOLD);
  cv.drawTextCentred('THURSDAY  \u2022  SIX STORIES THAT DEFINED THE DAY', W / 2, 126, 2, WHITE);
}

function drawPanel(cv: Canvas, story: Story, px: number, py: number, pw: number, ph: number): void {
  cv.fillRect(px, py, pw, ph, CARD);
  cv.frameRect(px, py, pw, ph, INK, 2);
  cv.fillRect(px, py, pw, 10, story.accent);
  // Pictogram.
  const picX = px + 8;
  const picY = py + 18;
  const picW = pw - 16;
  const picH = 196;
  story.draw(cv, picX, picY, picW, picH);
  cv.frameRect(picX, picY, picW, picH, INK, 2);
  // Region chip, top left of the pictogram.
  const chipW = cv.textWidth(story.tag, 2) + 16;
  cv.fillRect(picX + 8, picY + 8, chipW, 22, INK);
  cv.drawText(story.tag, picX + 16, picY + 13, 2, WHITE);
  // Headline and sub-line, centred.
  const cx = px + pw / 2;
  const inner = pw - 32;
  const afterHead = cv.drawWrappedCentred(story.headline, cx, picY + picH + 16, inner, 3, 26, INK);
  cv.drawWrappedCentred(story.sub, cx, afterHead + 10, inner, 2, 17, MUTED);
}

function buildImage(): Buffer {
  const cv = new Canvas(W, H, PAPER);
  drawMasthead(cv);
  const margin = 24;
  const gap = 16;
  const pw = 314;
  const ph = 392;
  const rows = [166, 574];
  const cols = [margin, margin + pw + gap, margin + 2 * (pw + gap)];
  for (let i = 0; i < STORIES.length; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    drawPanel(cv, STORIES[i]!, cols[col]!, rows[row]!, pw, ph);
  }
  // Footer.
  cv.drawTextCentred("FROM BEIJING TO KYIV TO NEW DELHI - ONE DAY IN THE WORLD'S NEWS", W / 2, 984, 2, INK);
  return encodePNG(cv);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const png = buildImage();
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`wrote ${join(outDir, 'entry.png')} (${png.length} bytes, ${W}x${H})`);
