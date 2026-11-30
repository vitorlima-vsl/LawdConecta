import { INGREDIENTS } from '../../domain/data/ingredients';
import type { IngredientId } from '../../domain/entities/Ingredient';
import amendoimImg from '../assets/ingredients/amendoim.webp';
import milhoImg from '../assets/ingredients/milho.webp';
import macaxeiraImg from '../assets/ingredients/macaxeira.webp';
import caranguejoImg from '../assets/ingredients/caranguejo.webp';
import cocoImg from '../assets/ingredients/coco.webp';
import aratuImg from '../assets/ingredients/aratu.webp';
import logoEvento from '../assets/evento/logo.webp';
import lawdGlobo from '../assets/logos/lawd-globo.webp';

/**
 * Story art (1080×1920) drawn straight on a canvas, so the app can hand the
 * visitor a PNG through the Web Share API. Layout follows
 * docs/roteiro-arte-stories: paper card with torn edge, perforated stamp,
 * ink stamp for the trait, hashtags and a LAWD signature footer.
 * Safe area: nothing essential above y=250 or below y=1580.
 */

const W = 1080;
const H = 1920;

const C = {
  pepino: '#003b0e',
  papel: '#fff6ea',
  pagina: '#f8ead6',
  areia: '#ffbb5c',
  cenoura: '#f2b15a',
  laranja: '#ff6400',
  amarelo: '#ffb700',
  tomate: '#af0101',
  azul: '#1d467d',
  cafe: '#7d450f',
} as const;

const SELO: Record<IngredientId, { bg: string; tinta: string }> = {
  amendoim: { bg: C.tomate, tinta: C.papel },
  milho: { bg: C.azul, tinta: C.papel },
  macaxeira: { bg: C.cenoura, tinta: C.pepino },
  caranguejo: { bg: C.cafe, tinta: C.papel },
  coco: { bg: C.laranja, tinta: '#00230a' },
  aratu: { bg: C.amarelo, tinta: C.pepino },
};

const ILUSTRACAO: Record<IngredientId, string> = {
  amendoim: amendoimImg,
  milho: milhoImg,
  macaxeira: macaxeiraImg,
  caranguejo: caranguejoImg,
  coco: cocoImg,
  aratu: aratuImg,
};

const TITULO = '"Gluten", "Montserrat Alternates", system-ui, sans-serif';
const FRASE = '"Montserrat Alternates", "Montserrat", system-ui, sans-serif';
const TEXTO = '"Montserrat", system-ui, sans-serif';

export interface StoryArtInput {
  readonly firstName: string;
  readonly ingredientIds: readonly IngredientId[];
}

export const MAX_NAME_LENGTH = 14;

export const truncateName = (name: string): string => {
  const chars = Array.from(name.trim());
  return chars.length > MAX_NAME_LENGTH ? `${chars.slice(0, MAX_NAME_LENGTH - 1).join('')}…` : chars.join('');
};

const loadImage = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const loadFonts = async (): Promise<void> => {
  if (!('fonts' in document)) return;
  try {
    await Promise.all([
      document.fonts.load('800 120px "Gluten"'),
      document.fonts.load('700 34px "Gluten"'),
      document.fonts.load('italic 600 44px "Montserrat Alternates"'),
      document.fonts.load('600 28px "Montserrat"'),
    ]);
  } catch {
    // Falls back to the stack's system fonts.
  }
};

/** Small deterministic PRNG so the torn edge and grain are stable per render. */
const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível');
  return { canvas, ctx };
};

const setLetterSpacing = (ctx: CanvasRenderingContext2D, px: number) => {
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${px}px`;
};

const wrap = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

/** Paper card outline with a hand-torn edge. */
const tornPath = (ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) => {
  const rand = rng(seed);
  const step = 16;
  const jitter = () => (rand() - 0.5) * 9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = step; x < w; x += step) ctx.lineTo(x, jitter());
  for (let y = 0; y < h; y += step) ctx.lineTo(w + jitter(), y);
  for (let x = w; x > 0; x -= step) ctx.lineTo(x, h + jitter());
  for (let y = h; y > 0; y -= step) ctx.lineTo(jitter(), y);
  ctx.closePath();
};

/** Perforated stamp: colored square with scalloped edges, grain and the art. */
const drawSelo = (
  ctx: CanvasRenderingContext2D,
  art: HTMLImageElement | null,
  id: IngredientId,
  size: number,
  cx: number,
  cy: number,
  rotateDeg: number,
  seed: number
) => {
  const { canvas: off, ctx: o } = makeCanvas(size, size);
  o.fillStyle = SELO[id].bg;
  o.fillRect(0, 0, size, size);

  // Print grain
  const rand = rng(seed);
  for (let i = 0; i < size * 3; i++) {
    o.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,246,234,0.14)';
    const r = 0.8 + rand() * 1.8;
    o.beginPath();
    o.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    o.fill();
  }

  if (art) {
    const pad = size * 0.1;
    o.drawImage(art, pad, pad, size - pad * 2, size - pad * 2);
  }

  // Perforation
  const holes = Math.round(size / 40);
  const gap = size / holes;
  const radius = gap * 0.3;
  o.globalCompositeOperation = 'destination-out';
  for (let i = 0; i <= holes; i++) {
    const p = i * gap;
    for (const [x, y] of [
      [p, 0],
      [p, size],
      [0, p],
      [size, p],
    ]) {
      o.beginPath();
      o.arc(x, y, radius, 0, Math.PI * 2);
      o.fill();
    }
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotateDeg * Math.PI) / 180);
  ctx.drawImage(off, -size / 2, -size / 2);
  ctx.restore();
};

/** Paints a single-color image (event logo) in the given ink. */
const tint = (img: HTMLImageElement, color: string, w: number, h: number) => {
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.drawImage(img, 0, 0, w, h);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  return canvas;
};

/** Double-framed ink stamp for the trait. Returns its width. */
const drawCarimbo = (
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  rotateDeg: number,
  fontPx: number
): number => {
  ctx.save();
  ctx.font = `700 ${fontPx}px ${TITULO}`;
  setLetterSpacing(ctx, 5);
  const label = text.toUpperCase();
  const tw = ctx.measureText(label).width;
  const w = tw + 56;
  const h = fontPx + 36;
  ctx.translate(cx, cy);
  ctx.rotate((rotateDeg * Math.PI) / 180);
  ctx.strokeStyle = C.tomate;
  ctx.fillStyle = C.tomate;
  ctx.lineWidth = 5;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 2;
  ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 2.5, 3);
  ctx.restore();
  return w;
};

export async function renderStoryArt(input: StoryArtInput): Promise<Blob> {
  const ids = input.ingredientIds.slice(0, 2);
  const isTie = ids.length > 1;
  const profiles = ids.map((id) => INGREDIENTS[id]);
  const first = profiles[0];
  const name = truncateName(input.firstName).toUpperCase();

  const [, mural, logo, globo, ...arts] = await Promise.all([
    loadFonts(),
    loadImage('/texturas/mural.svg'),
    loadImage(logoEvento),
    loadImage(lawdGlobo),
    ...ids.map((id) => loadImage(ILUSTRACAO[id])),
  ]);

  const { canvas, ctx } = makeCanvas(W, H);

  // 1. Background: mural under a cream veil
  ctx.fillStyle = C.pagina;
  ctx.fillRect(0, 0, W, H);
  if (mural) {
    const tw = 600;
    const th = 450;
    for (let y = 0; y < H; y += th) for (let x = 0; x < W; x += tw) ctx.drawImage(mural, x, y, tw, th);
  }
  ctx.fillStyle = 'rgba(248,234,214,0.5)';
  ctx.fillRect(0, 0, W, H);

  // 2. Paper card (tilted, hard offset shadow)
  const CW = 920;
  const CH = 1290;
  const cardY = 275;
  ctx.save();
  ctx.translate(W / 2, cardY + CH / 2);
  ctx.rotate((-1.5 * Math.PI) / 180);
  ctx.translate(-CW / 2, -CH / 2);

  ctx.save();
  ctx.translate(14, 14);
  tornPath(ctx, CW, CH, 7);
  ctx.fillStyle = C.pepino;
  ctx.fill();
  ctx.restore();

  tornPath(ctx, CW, CH, 7);
  ctx.fillStyle = C.papel;
  ctx.fill();
  ctx.save();
  tornPath(ctx, CW, CH, 7);
  ctx.clip();

  // Header
  if (logo) {
    const lh = 130;
    const lw = Math.round((lh * logo.width) / logo.height);
    ctx.drawImage(tint(logo, C.pepino, lw, lh), 48, 40);
  }
  ctx.fillStyle = C.pepino;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'right';
  ctx.font = `700 28px ${TITULO}`;
  setLetterSpacing(ctx, 2);
  ctx.fillText('STAND INTERATIVO', CW - 48, 100);
  ctx.fillText('LAWD', CW - 48, 136);

  // Call
  ctx.textAlign = 'center';
  ctx.font = `700 34px ${TITULO}`;
  setLetterSpacing(ctx, 1);
  ctx.fillStyle = C.pepino;
  ctx.fillText(`${name}, NA MESA SERGIPANA VOCÊ É`, CW / 2, 250);
  setLetterSpacing(ctx, 0);

  // Phrase measured first so the stamp can adapt when it needs three lines
  ctx.font = `italic 600 44px ${FRASE}`;
  const frase = wrap(ctx, `“${first.tagline}”`, CW - 130).slice(0, 3);
  const seloSize = isTie ? 360 : frase.length > 2 ? 400 : 440;

  // Stamps
  let y = 280;
  if (isTie) {
    const cy = y + seloSize / 2;
    drawSelo(ctx, arts[0], ids[0], seloSize, CW / 2 - 125, cy, -4, 11);
    drawSelo(ctx, arts[1], ids[1], seloSize, CW / 2 + 125, cy + 10, 4, 23);
  } else {
    drawSelo(ctx, arts[0], ids[0], seloSize, CW / 2, y + seloSize / 2, -3, 11);
  }
  y += seloSize + (isTie ? 40 : 28);

  // Ingredient name: full size for a single ingredient, fitted only on ties
  const nomeIngrediente = profiles.map((p) => p.name).join(' + ');
  let namePx = 120;
  ctx.font = `800 ${namePx}px ${TITULO}`;
  if (isTie) {
    while (ctx.measureText(nomeIngrediente).width > CW - 96 && namePx > 56) {
      namePx -= 4;
      ctx.font = `800 ${namePx}px ${TITULO}`;
    }
  }
  ctx.fillStyle = C.pepino;
  ctx.fillText(nomeIngrediente, CW / 2, y + namePx * 0.8);
  y += namePx * 0.8 + 30;

  // Trait stamp(s)
  const carimboPx = isTie ? 30 : 36;
  if (isTie) {
    drawCarimbo(ctx, profiles[0].trait, CW / 2 - 175, y + 38, -4, carimboPx);
    drawCarimbo(ctx, profiles[1].trait, CW / 2 + 175, y + 38, 3, carimboPx);
  } else {
    drawCarimbo(ctx, first.trait, CW / 2, y + 38, -4, carimboPx);
  }
  y += 100;

  // Phrase
  ctx.fillStyle = C.pepino;
  ctx.font = `italic 600 44px ${FRASE}`;
  frase.forEach((line, i) => ctx.fillText(line, CW / 2, y + 40 + i * 54));
  y += 40 + (frase.length - 1) * 54 + 52;

  // Hashtags
  ctx.fillStyle = '#9c0101';
  ctx.font = `700 30px ${TITULO}`;
  ctx.fillText(
    first.keywords
      .slice(0, 3)
      .map((k) => `#${k}`)
      .join('  '),
    CW / 2,
    y
  );

  // Footer
  const fy = CH - 118;
  ctx.strokeStyle = C.cafe;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(48, fy);
  ctx.lineTo(CW - 48, fy);
  ctx.stroke();
  ctx.setLineDash([]);
  if (globo) ctx.drawImage(globo, 64, fy + 22, 72, 72);
  ctx.textAlign = 'left';
  ctx.fillStyle = C.pepino;
  ctx.font = `700 30px ${TITULO}`;
  ctx.fillText('Uma experiência LAWD UFS', 156, fy + 52);
  ctx.fillStyle = C.cafe;
  ctx.font = `600 28px ${TEXTO}`;
  ctx.fillText('Descubra o seu no stand!', 156, fy + 90);
  ctx.restore(); // clip

  // 3. Orange tape across the top edge
  ctx.save();
  ctx.translate(CW - 250, 6);
  ctx.rotate((5 * Math.PI) / 180);
  ctx.fillStyle = C.laranja;
  ctx.fillRect(-200, -26, 400, 52);
  ctx.fillStyle = C.pepino;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 28px ${TITULO}`;
  setLetterSpacing(ctx, 1);
  ctx.fillText('CAFÉ COM CASE À MESA', 0, 2);
  ctx.restore();

  ctx.restore();

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao gerar a imagem'))), 'image/png')
  );
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled';

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
};

/** Web Share API with file; falls back to a download when unsupported. */
export async function shareStoryArt(blob: Blob, filename: string): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}
