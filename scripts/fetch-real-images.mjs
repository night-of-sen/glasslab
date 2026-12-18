#!/usr/bin/env node
/**
 * Fetches real official product images (from Wikimedia Commons & official vendor og:image)
 * into apps/web/assets/devices/<device-id>.jpg so every smart-glasses card displays real hardware.
 * Run locally: node scripts/fetch-real-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'apps/web/assets/devices');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Official product pages whose og:image / twitter:image points to clean official hardware press photos
const SOURCES = {
  'apple-vision-pro': {
    wikimedia: 'File:AR-_Apple_Vision_Pro_(2023).png',
    pageUrl: 'https://www.apple.com/apple-vision-pro/',
  },
  'snap-spectacles': {
    wikimedia: 'File:5th_Generation_Snapchat_Spectacles.png',
    pageUrl: 'https://www.spectacles.com/',
  },
  'quest-webxr': {
    pageUrl: 'https://www.meta.com/quest/quest-3/',
  },
  'samsung-android-xr': {
    pageUrl: 'https://www.android.com/xr/',
  },
  'pico-4-ultra': {
    pageUrl: 'https://www.picoxr.com/global/products/pico4-ultra',
  },
  'xreal-sbs': {
    pageUrl: 'https://www.xreal.com/',
  },
  'viture-xr': {
    pageUrl: 'https://www.viture.com/developer',
  },
  'rayneo-x3': {
    pageUrl: 'https://open.rayneo.com/',
  },
  'rokid-hud': {
    pageUrl: 'https://global.rokid.com/',
  },
  'inmo-air3': {
    pageUrl: 'https://www.inmoglass.com/',
  },
  'even-g2': {
    pageUrl: 'https://www.evenrealities.com/',
  },
  'starv-air2': {
    pageUrl: 'https://www.meizu.com/global/product/starv-air2/specs',
  },
  'meta-rayban-display': {
    pageUrl: 'https://wearables.developer.meta.com/docs/develop/dat/display-overview/',
  },
  'brilliant-frame': {
    pageUrl: 'https://brilliant.xyz/',
  },
};

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';

async function getWikimediaUrl(fileTitle) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url&iiurlwidth=1000&format=json`;
  const res = await fetch(api, { headers: { 'User-Agent': 'GlassLab/0.2 (open-source hardware registry)' } });
  if (!res.ok) return null;
  const json = await res.json();
  const pages = json?.query?.pages || {};
  const first = Object.values(pages)[0];
  return first?.imageinfo?.[0]?.thumburl || first?.imageinfo?.[0]?.url || null;
}

async function getOgImage(pageUrl) {
  const res = await fetch(pageUrl, {
    headers: { 'User-Agent': UA, Accept: 'text/html' },
    redirect: 'follow',
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return null;
  const html = await res.text();
  const m =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
    html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
  if (!m) return null;
  return new URL(m[1], pageUrl).href;
}

async function downloadImage(imgUrl, outPath) {
  const res = await fetch(imgUrl, {
    headers: { 'User-Agent': UA, Accept: 'image/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (!ct.startsWith('image/')) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 4000) return false;
  fs.writeFileSync(outPath, buf);
  return true;
}

async function main() {
  let ok = 0;
  for (const [id, src] of Object.entries(SOURCES)) {
    const outPath = path.join(OUT_DIR, `${id}.jpg`);
    let url = null;
    try {
      if (src.wikimedia) url = await getWikimediaUrl(src.wikimedia);
      if (!url && src.pageUrl) url = await getOgImage(src.pageUrl);
      if (url && (await downloadImage(url, outPath))) {
        ok++;
        console.log(`[OK  ] ${id.padEnd(22)} <- ${url}`);
      } else {
        console.log(`[SKIP] ${id.padEnd(22)} (no clean image fetched; will use clean studio fallback)`);
      }
    } catch (err) {
      console.log(`[SKIP] ${id.padEnd(22)} (${err.message})`);
    }
  }
  console.log(`\nFetched ${ok}/${Object.keys(SOURCES).length} real product images into ${OUT_DIR}`);
}

main();
