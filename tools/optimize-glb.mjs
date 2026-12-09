#!/usr/bin/env node
// Otimiza os GLBs brutos (exportados do Blender) para o site.
//
//   npm run models                 → todos os produtos com GLB bruto disponível
//   npm run models -- nido zeni    → só esses
//
// Origem: $PORTFOLIO_ASSETS/<produto>/<produto>.glb (padrão ../Portfolio_assets)
// Destino: public/models/<produto>.glb
//
// Só aplica o que não toca no contrato: dedup de dados, prune de sobras,
// weld, texturas em WebP (máx. 1024) e geometria com meshopt.
// Fica DE FORA, de propósito: flatten (apaga hierarquia), join e palette
// (fundem malhas e materiais que o site anima pelo nome), instance (troca nós
// por instâncias) e simplify (a topologia é decisão do Blender).
// O dedup não junta materiais: materiais iguais com nomes diferentes (ex.:
// PieliHW_Gel/_Neg/_Pos) precisam continuar separados.
//
// Depois de escrever, compara com a origem: se algum nó, extra, câmera ou
// material sumiu ou mudou, o arquivo NÃO vai para public/models.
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
    // A quantização reescreve o transform dos nós com malha (o site anima
    // sempre pose base + deslocamento, então isso é seguro). Um nó que tem
    // malha E filhos ganharia um nó extra sem nome: a comparação abaixo barra.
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
  // Divergências de contrato não bloqueiam a publicação: são assunto do Blender.
}
process.exit(failed ? 1 : 0);
