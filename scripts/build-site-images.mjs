// Builds the web copies of YAFE's images into public/.
// Sources stay where they are (the generated Drop 01 set in docs/, the brand
// folders in ~/Documents). Run: node scripts/build-site-images.mjs [steps]
// where steps are any of: products photos mockups graphics (default: all).
//
// Product views: front, three-quarter, side and back are the whole generated
// photos (no cut-outs). The close-up is cropped from the front original using
// the crop box in plan.json.
import sharp from 'sharp';
import { readFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const aiSet = path.join(root, 'docs/homepage-rail/prototype/photos/ai-set');
const brand = path.join(homedir(), 'Documents/YAFE Brand');
const pub = path.join(root, 'public');

// site product id -> generated piece id
const PRODUCTS = {
  'yafe-001': 'g04-ngozi',
  'yafe-002': 'g03-oluwaseun',
  'yafe-003': 'g06-chidinma',
  'yafe-004': 'g09-amina',
  'yafe-005': 'g08-adaeze',
  'yafe-006': 'g05-folake',
  'yafe-007': 'g14-ifeoma',
  'yafe-008': 'g11-yetunde',
  // The other seven pieces of the generated Drop 01 set (added 2 Dec 2026).
  'yafe-009': 'g01-kemi',
  'yafe-010': 'g02-bisi',
  'yafe-011': 'g07-funmi',
  'yafe-012': 'g10-halima',
  'yafe-013': 'g12-zainab',
  'yafe-014': 'g13-ronke',
  'yafe-015': 'g15-tolu',
};
// plan.json's close-up box for Folake lands on the hanger; aim at the waistband.
const DETAIL_OVERRIDE = { 'g05-folake': { cx: 0.5, cy: 0.38, h: 0.26 } };
const VIEWS = { front: 'front', 'three-quarter': 'q45', side: 'side', back: 'back' };

// Approved photography (Tolani's 11). Pinterest picks are left out: they are
// under 900 px and need the creators' permission before public use. retna_4
// isn't downloaded yet.
const PHOTOS = ['pexels_1', 'unsplash_3', 'pexels_2', 'pexels_15', 'burst_1', 'lummi_8', 'lummi_9'];

const MOCKUPS = ['pk-01-mailer-open', 'pk-03-swing-tags', 'pk-06-garment-bag', 'pk-10-flat-lay'];

const GRAPHICS = [
  ['01 Patterns/yafe__yafe-repeat/yafe-repeat__cobalt-on-paper.svg', 'pattern-cobalt-on-paper.svg'],
  ['01 Patterns/yafe__yafe-repeat/yafe-repeat__paper-on-cobalt.svg', 'pattern-paper-on-cobalt.svg'],
  ['01 Patterns/yafe__yafe-repeat/yafe-repeat__mist-on-ink.svg', 'pattern-mist-on-ink.svg'],
  ['01 Patterns/yafe__yafe-repeat/yafe-repeat__blush-on-paper.svg', 'pattern-blush-on-paper.svg'],
  ['04 Lines, stitches and marks/yafe__stitch-underline/stitch-underline__coral.svg', 'stitch-underline-coral.svg'],
  ['04 Lines, stitches and marks/yafe__stitch-straight/stitch-straight__coral.svg', 'stitch-straight-coral.svg'],
  ['05 Tailoring motifs/yafe__hanger/hanger__ink.svg', 'hanger-ink.svg'],
];

const jpeg = { quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' };

async function out(dir) {
  await mkdir(dir, { recursive: true });
  return dir;
}

async function products() {
  const plan = JSON.parse(await readFile(path.join(aiSet, 'plan.json'), 'utf8'));
  for (const [id, piece] of Object.entries(PRODUCTS)) {
    const dir = await out(path.join(pub, 'products/drop01', id));
    for (const [name, file] of Object.entries(VIEWS)) {
      await sharp(path.join(aiSet, piece, `${file}.png`))
        .resize({ width: 1600, height: 2400, fit: 'inside' })
        .jpeg(jpeg)
        .toFile(path.join(dir, `${name}.jpg`));
    }
    const box = DETAIL_OVERRIDE[piece] ?? plan.pieces.find((p) => p.id === piece).detail;
    const src = sharp(path.join(aiSet, piece, 'front.png'));
    const { width: W, height: H } = await src.metadata();
    const h = Math.round(box.h * H);
    const w = Math.round(h * 0.8);
    const left = Math.max(0, Math.min(W - w, Math.round(box.cx * W - w / 2)));
    const top = Math.max(0, Math.min(H - h, Math.round(box.cy * H - h / 2)));
    await src
      .extract({ left, top, width: w, height: h })
      .resize({ width: 1200, height: 1500, fit: 'cover' })
      .jpeg(jpeg)
      .toFile(path.join(dir, 'detail.jpg'));
    console.log('product', id, piece);
  }
}

async function photos() {
  const dir = await out(path.join(pub, 'photos'));
  for (const name of PHOTOS) {
    const src = ['jpg', 'png'].map((e) => path.join(brand, 'Photography/Approved', `${name}.${e}`)).find(existsSync);
    // 4K: long edge up to 3840 (the largest size next/image serves), never upscaled.
    await sharp(src)
      .rotate()
      .resize({ width: 3840, height: 3840, fit: 'inside', withoutEnlargement: true })
      .jpeg({ ...jpeg, quality: 90 })
      .toFile(path.join(dir, `${name}.jpg`));
    console.log('photo', name);
  }
}

async function mockups() {
  const dir = await out(path.join(pub, 'brand/mockups'));
  for (const name of MOCKUPS) {
    await sharp(path.join(brand, 'Mockups', `${name}.png`))
      .resize({ width: 2000 })
      .jpeg({ ...jpeg, quality: 84 })
      .toFile(path.join(dir, `${name}.jpg`));
    console.log('mockup', name);
  }
}

async function graphics() {
  const dir = await out(path.join(pub, 'brand'));
  for (const [from, to] of GRAPHICS) {
    await copyFile(path.join(brand, 'Graphics library', from), path.join(dir, to));
  }
  await sharp(path.join(brand, 'Mockups/_art/badge_71-26.png'))
    .resize({ width: 512 })
    .png()
    .toFile(path.join(dir, 'badge.png'));
  await sharp(path.join(brand, 'Mockups/_art/insiders_card_front.png'))
    .resize({ width: 1400 })
    .png()
    .toFile(path.join(dir, 'insiders-card.png'));
  // App icon (M2: the Y in a cobalt circle) for the browser tab.
  await sharp(path.join(brand, 'Mockups/_art/app_icon.png')).resize(512).png().toFile(path.join(root, 'src/app/icon.png'));
  await sharp(path.join(brand, 'Mockups/_art/app_icon.png')).resize(180).png().toFile(path.join(root, 'src/app/apple-icon.png'));
  console.log('graphics done');
}

const steps = process.argv.slice(2);
const run = (name) => steps.length === 0 || steps.includes(name);
if (run('products')) await products();
if (run('photos')) await photos();
if (run('mockups')) await mockups();
if (run('graphics')) await graphics();
