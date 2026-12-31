import * as THREE from 'three';
import type { MaterialId } from '../../data/roofIntelligence';

const TEXTURE_SIZE = 512;
const textureCache = new Map<string, THREE.CanvasTexture>();

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean;
  const value = Number.parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgbString([r, g, b]: Rgb, alpha = 1): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `rgba(${clamp(r)}, ${clamp(g)}, ${clamp(b)}, ${alpha})`;
}

/** amount from -1 (black) to 1 (white). */
function shade(hex: string, amount: number, alpha = 1): string {
  const [r, g, b] = parseHex(hex);
  const target = amount >= 0 ? 255 : 0;
  const t = Math.abs(amount);
  return rgbString([r + (target - r) * t, g + (target - g) * t, b + (target - b) * t], alpha);
}

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function seedFromString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function addSpeckle(
  ctx: CanvasRenderingContext2D,
  base: string,
  random: () => number,
  count: number,
  maxSize = 1.8,
  alpha = 0.3,
) {
  for (let i = 0; i < count; i += 1) {
    const x = random() * TEXTURE_SIZE;
    const y = random() * TEXTURE_SIZE;
    const size = 0.6 + random() * maxSize;
    const tone = (random() - 0.5) * 0.55;
    ctx.fillStyle = shade(base, tone, alpha * (0.4 + random() * 0.6));
    ctx.fillRect(x, y, size, size);
  }
}

function drawAsphalt(ctx: CanvasRenderingContext2D, base: string, random: () => number) {
  ctx.fillStyle = shade(base, -0.42);
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  const rows = 8;
  const tabs = 4;
  const rowHeight = TEXTURE_SIZE / rows;
  const tabWidth = TEXTURE_SIZE / tabs;

  for (let row = 0; row < rows; row += 1) {
    const y = row * rowHeight;
    const offset = row % 2 === 0 ? 0 : -tabWidth / 2;
    for (let col = -1; col <= tabs; col += 1) {
      const x = offset + col * tabWidth;
      const variation = (random() - 0.5) * 0.2;
      ctx.fillStyle = shade(base, variation - 0.04);
      ctx.fillRect(x + 1.5, y + 1.5, tabWidth - 3, rowHeight - 3);

      const tabGradient = ctx.createLinearGradient(0, y, 0, y + rowHeight);
      tabGradient.addColorStop(0, 'rgba(255,255,255,0.06)');
      tabGradient.addColorStop(0.55, 'rgba(255,255,255,0)');
      tabGradient.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = tabGradient;
      ctx.fillRect(x + 1.5, y + 1.5, tabWidth - 3, rowHeight - 3);

      // Keyway notch typical of architectural shingles.
      if (col >= 0 && col < tabs) {
        ctx.fillStyle = shade(base, -0.5, 0.8);
        ctx.fillRect(x + tabWidth / 2 - 7, y + 5, 14, 3);
      }
    }

    // Shadow line under each course.
    const shadow = ctx.createLinearGradient(0, y + rowHeight - 10, 0, y + rowHeight);
    shadow.addColorStop(0, 'rgba(0,0,0,0)');
    shadow.addColorStop(1, 'rgba(0,0,0,0.36)');
    ctx.fillStyle = shadow;
    ctx.fillRect(0, y + rowHeight - 10, TEXTURE_SIZE, 10);
  }

  addSpeckle(ctx, base, random, 6500, 2, 0.34);
}

function drawMetal(ctx: CanvasRenderingContext2D, base: string, random: () => number) {
  const panels = 6;
  const panelWidth = TEXTURE_SIZE / panels;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  for (let i = 0; i < panels; i += 1) {
    const x = i * panelWidth;
    const gradient = ctx.createLinearGradient(x, 0, x + panelWidth, 0);
    gradient.addColorStop(0, shade(base, -0.22));
    gradient.addColorStop(0.14, shade(base, 0.2));
    gradient.addColorStop(0.34, base);
    gradient.addColorStop(0.78, shade(base, -0.05));
    gradient.addColorStop(1, shade(base, -0.28));
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, panelWidth, TEXTURE_SIZE);

    // Raised standing seam.
    ctx.fillStyle = shade(base, 0.34, 0.85);
    ctx.fillRect(x - 2.5, 0, 5, TEXTURE_SIZE);
    ctx.fillStyle = shade(base, -0.55, 0.95);
    ctx.fillRect(x + 3, 0, 5, TEXTURE_SIZE);
    ctx.fillStyle = shade(base, 0.14, 0.5);
    ctx.fillRect(x + 8, 0, 2, TEXTURE_SIZE);
  }

  // Subtle brushed-metal streaking.
  for (let i = 0; i < 320; i += 1) {
    const x = random() * TEXTURE_SIZE;
    const y = random() * TEXTURE_SIZE;
    const length = 20 + random() * 120;
    ctx.fillStyle = random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, y, 1, length);
  }
}

function drawTile(ctx: CanvasRenderingContext2D, base: string, random: () => number) {
  ctx.fillStyle = shade(base, -0.4);
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  const cols = 8;
  const rows = 8;
  const colWidth = TEXTURE_SIZE / cols;
  const rowHeight = TEXTURE_SIZE / rows;

  for (let col = 0; col < cols; col += 1) {
    const x = col * colWidth;
    for (let row = 0; row < rows; row += 1) {
      const y = row * rowHeight;
      const variation = (random() - 0.5) * 0.16;

      const barrel = ctx.createLinearGradient(x, 0, x + colWidth, 0);
      barrel.addColorStop(0, shade(base, variation - 0.42));
      barrel.addColorStop(0.18, shade(base, variation - 0.12));
      barrel.addColorStop(0.44, shade(base, variation + 0.22));
      barrel.addColorStop(0.68, shade(base, variation + 0.04));
      barrel.addColorStop(1, shade(base, variation - 0.48));
      ctx.fillStyle = barrel;
      ctx.fillRect(x + 1.5, y, colWidth - 3, rowHeight);

      // Overlap shadow from the tile course above.
      const overlap = ctx.createLinearGradient(0, y + rowHeight - 17, 0, y + rowHeight);
      overlap.addColorStop(0, 'rgba(0,0,0,0)');
      overlap.addColorStop(1, 'rgba(0,0,0,0.44)');
      ctx.fillStyle = overlap;
      ctx.fillRect(x + 1.5, y + rowHeight - 17, colWidth - 3, 17);

      // Curved bottom lip of the barrel tile.
      ctx.beginPath();
      ctx.ellipse(
        x + colWidth / 2,
        y + rowHeight - 2,
        colWidth / 2 - 2,
        5,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = shade(base, variation - 0.28);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(
        x + colWidth / 2,
        y + rowHeight - 4,
        colWidth / 2 - 6,
        3,
        0,
        Math.PI,
        Math.PI * 2,
      );
      ctx.fillStyle = shade(base, variation + 0.16, 0.65);
      ctx.fill();
    }
  }

  addSpeckle(ctx, base, random, 2200, 1.6, 0.22);
}

function drawFlat(ctx: CanvasRenderingContext2D, base: string, random: () => number) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  // Membrane mottling.
  for (let i = 0; i < 70; i += 1) {
    const x = random() * TEXTURE_SIZE;
    const y = random() * TEXTURE_SIZE;
    const radius = 20 + random() * 60;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // Welded sheet seams.
  const seamPositions = [0, 170.67, 341.33];
  for (const x of seamPositions) {
    ctx.fillStyle = shade(base, -0.34, 0.75);
    ctx.fillRect(x - 1.5, 0, 3, TEXTURE_SIZE);
    ctx.fillStyle = shade(base, 0.26, 0.65);
    ctx.fillRect(x + 2, 0, 2.5, TEXTURE_SIZE);
    ctx.fillStyle = shade(base, -0.2, 0.3);
    ctx.fillRect(x + 7, 0, 12, TEXTURE_SIZE);
  }

  // Horizontal lap seam through the middle of each sheet.
  ctx.fillStyle = shade(base, -0.28, 0.6);
  ctx.fillRect(0, 254, TEXTURE_SIZE, 3);
  ctx.fillStyle = shade(base, 0.24, 0.5);
  ctx.fillRect(0, 258, TEXTURE_SIZE, 2);

  addSpeckle(ctx, base, random, 4200, 1.4, 0.2);
}

function drawSlate(ctx: CanvasRenderingContext2D, base: string, random: () => number) {
  ctx.fillStyle = shade(base, -0.52);
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  const rows = 8;
  const slatesPerRow = 4;
  const rowHeight = TEXTURE_SIZE / rows;
  const slateWidth = TEXTURE_SIZE / slatesPerRow;

  for (let row = 0; row < rows; row += 1) {
    const y = row * rowHeight;
    const offset = row % 2 === 0 ? 0 : -slateWidth / 2;
    for (let col = -1; col <= slatesPerRow; col += 1) {
      const x = offset + col * slateWidth;
      const variation = (random() - 0.5) * 0.2;
      ctx.fillStyle = shade(base, variation);
      ctx.fillRect(x + 2, y + 1.5, slateWidth - 4, rowHeight - 3);

      const face = ctx.createLinearGradient(0, y, 0, y + rowHeight);
      face.addColorStop(0, 'rgba(255,255,255,0.06)');
      face.addColorStop(0.55, 'rgba(255,255,255,0)');
      face.addColorStop(1, 'rgba(0,0,0,0.24)');
      ctx.fillStyle = face;
      ctx.fillRect(x + 2, y + 1.5, slateWidth - 4, rowHeight - 3);

      // Soft cleft texture lines unique to natural slate.
      ctx.strokeStyle = shade(base, variation + 0.16, 0.28);
      ctx.lineWidth = 1;
      for (let line = 0; line < 2; line += 1) {
        const ly = y + 12 + random() * (rowHeight - 24);
        ctx.beginPath();
        ctx.moveTo(x + 8, ly);
        ctx.lineTo(x + slateWidth - 8, ly + (random() - 0.5) * 5);
        ctx.stroke();
      }
    }
    const shadow = ctx.createLinearGradient(0, y + rowHeight - 8, 0, y + rowHeight);
    shadow.addColorStop(0, 'rgba(0,0,0,0)');
    shadow.addColorStop(1, 'rgba(0,0,0,0.36)');
    ctx.fillStyle = shadow;
    ctx.fillRect(0, y + rowHeight - 8, TEXTURE_SIZE, 8);
  }

  addSpeckle(ctx, base, random, 1800, 1.5, 0.2);
}

/**
 * Returns a cached procedural CanvasTexture for the selected roof material and colour.
 * Textures are generated in the browser only — no external image requests.
 */
export function getRoofTexture(materialId: MaterialId, colorHex: string): THREE.CanvasTexture {
  const key = `${materialId}:${colorHex.toLowerCase()}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas is unavailable for roof texture generation.');
  }

  const random = createRandom(seedFromString(key));

  switch (materialId) {
    case 'asphalt':
      drawAsphalt(ctx, colorHex, random);
      break;
    case 'metal':
      drawMetal(ctx, colorHex, random);
      break;
    case 'tile':
      drawTile(ctx, colorHex, random);
      break;
    case 'flat':
      drawFlat(ctx, colorHex, random);
      break;
    case 'slate':
      drawSlate(ctx, colorHex, random);
      break;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  textureCache.set(key, texture);
  return texture;
}
