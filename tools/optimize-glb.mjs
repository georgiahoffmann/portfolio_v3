#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { CONTRACTS } from './contracts.mjs';
import { checkContract, comparePreserved, printReport } from './check-contract.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const ASSETS = path.resolve(process.env.PORTFOLIO_ASSETS || path.join(ROOT, '..', 'Portfolio_assets'));
const OUT = path.join(ROOT, 'public', 'models');

const wanted = process.argv.slice(2);
const products = (wanted.length ? wanted : Object.keys(CONTRACTS))
  .filter(p => fs.existsSync(path.join(ASSETS, p, `${p}.glb`)) || (wanted.length && console.log(`! ${p}: sem ${p}.glb em ${ASSETS}/${p}`)));

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

fs.mkdirSync(OUT, { recursive: true });
let failed = false;

for (const p of products) {
  const src = path.join(ASSETS, p, `${p}.glb`);
  const tmp = path.join(OUT, `.${p}.tmp.glb`);
  const out = path.join(OUT, `${p}.glb`);
  const t0 = performance.now();

  const doc = await io.read(src);
  await doc.transform(
    dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH, PropertyType.TEXTURE] }),
    prune({ keepLeaves: true, keepExtras: true, keepAttributes: false }),
    weld(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 88 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await io.write(tmp, doc);

  const lost = comparePreserved(tmp, src);
  const before = fs.statSync(src).size, after = fs.statSync(tmp).size;
  console.log(`\n${p}: ${(before / 1048576).toFixed(2)} MB → ${(after / 1048576).toFixed(2)} MB em ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  if (lost.length) {
    failed = true;
    if (!process.env.KEEP_TMP) fs.rmSync(tmp);
    console.log('  ✗ a otimização alterou o contrato; arquivo descartado:');
    lost.forEach(e => console.log(`    - ${e}`));
    continue;
  }
  fs.renameSync(tmp, out);
  console.log('  ✓ nós, extras, câmeras e materiais preservados');
  const r = checkContract(p, out);
  printReport(p, r);
}
process.exit(failed ? 1 : 0);
