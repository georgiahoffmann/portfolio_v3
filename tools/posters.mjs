// Posters da câmera "heroi": render do Blender com fundo transparente
// (film_transparent), composto sobre o fundo do site e salvo em AVIF/WebP
// nos tamanhos que o <picture> das páginas usa.
// Uso: npm run posters [nido zeni pielli]
// Entrada: $PORTFOLIO_ASSETS/<p>/poster_heroi_alpha.png → public/posters/<p>-heroi-<w>.{avif,webp}
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ASSETS = process.env.PORTFOLIO_ASSETS || path.resolve('../Portfolio_assets');
const OUT = 'public/posters';
const WIDTHS = [960, 1440, 1920];
const BG = '#F2F1EE';
const products = process.argv.slice(2).length ? process.argv.slice(2) : ['nido', 'zeni', 'pielli'];

fs.mkdirSync(OUT, { recursive: true });
for (const p of products) {
  const src = path.join(ASSETS, p, 'poster_heroi_alpha.png');
  if (!fs.existsSync(src)) { console.log(`${p}: sem ${src}`); continue; }
  const flat = await sharp(src).flatten({ background: BG }).toBuffer();
  const sizes = [];
  for (const w of WIDTHS) {
    const img = sharp(flat).resize(w);
    const base = path.join(OUT, `${p}-heroi-${w}`);
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(base + '.avif');
    await img.clone().webp({ quality: 82 }).toFile(base + '.webp');
    sizes.push(`${w}: ${(fs.statSync(base + '.avif').size / 1024).toFixed(1)}/${(fs.statSync(base + '.webp').size / 1024).toFixed(1)} KB`);
  }
  // Fração da largura ocupada pelo produto (para calibrar --poster-k).
  const { data, info } = await sharp(src).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, x1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[y * info.width + x] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
  console.log(`${p}: avif/webp ${sizes.join(' · ')} · produto ocupa ${((x1 - x0 + 1) / info.width).toFixed(3)} da largura`);
}
