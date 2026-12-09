#!/usr/bin/env node
// Checagem de contrato e de orçamento de um GLB de produto.
//
//   node tools/check-contract.mjs nido                       → public/models/nido.glb
//   node tools/check-contract.mjs nido caminho/do.glb
//   node tools/check-contract.mjs nido otimizado.glb --against bruto.glb
//
// --against compara o arquivo com a origem e falha se a otimização perdeu
// algo que o site usa: nomes e hierarquia de nós, extras, câmeras, nomes e
// extras de materiais, e o transform de nós sem malha (dobradiças, grupos,
// câmeras). Sai com código 1 se houver erro.
import path from 'node:path';
import { readGlb, threeName, budget } from './glb-read.mjs';
import { CONTRACTS, BUDGET } from './contracts.mjs';

export function checkContract(product, file) {
  const spec = CONTRACTS[product];
  if (!spec) throw new Error(`produto desconhecido: ${product}`);
  const glb = readGlb(file);
  const j = glb.json;
  const errors = [], warnings = [];
  const nodes = j.nodes || [];
  const byName = new Map(nodes.map(n => [n.name, n]));
  const threeNames = new Set(nodes.map(n => threeName(n.name)));

  // Nomes que o GLTFLoader vai alterar (pontos, espaços, barras...).
  const renamed = nodes.filter(n => n.name && threeName(n.name) !== n.name).map(n => `${n.name} → ${threeName(n.name)}`);
  if (renamed.length) warnings.push(`nós renomeados pelo GLTFLoader (o site procura pelo nome saneado): ${renamed.join(', ')}`);

  if (!byName.has(spec.root)) errors.push(`nó raiz "${spec.root}" ausente`);
  for (const [name, keys] of Object.entries(spec.nodes || {})) {
    const n = byName.get(name);
    if (!n) { errors.push(`nó "${name}" ausente`); continue; }
    for (const k of keys) if (!(n.extras && k in n.extras)) errors.push(`nó "${name}" sem extras.${k}`);
  }
  for (const [name, maxDeg] of Object.entries(spec.hingeDeg || {})) {
    const a = byName.get(name)?.extras?.open_angle;
    if (a == null) continue;
    const deg = Math.abs(a) * 180 / Math.PI;
    if (Math.abs(deg - maxDeg) > 2) warnings.push(`${name}.open_angle = ${deg.toFixed(1)}°, combinado ≈ ${maxDeg}°`);
  }
  if (spec.childrenNeed) {
    const ri = nodes.indexOf(byName.get(spec.root));
    for (const c of nodes[ri]?.children || []) {
      for (const k of spec.childrenNeed) if (!(nodes[c].extras && k in nodes[c].extras)) errors.push(`filha "${nodes[c].name}" sem extras.${k}`);
    }
  }
  for (const [g, keys] of Object.entries(spec.groupNeeds || {})) {
    const members = nodes.filter(n => n.extras?.grupo === g);
    if (!members.length) errors.push(`nenhum nó com grupo="${g}"`);
    for (const n of members) for (const k of keys) if (!(k in n.extras)) errors.push(`"${n.name}" (grupo ${g}) sem extras.${k}`);
  }
  const mats = new Map((j.materials || []).map(m => [m.name, m]));
  for (const [name, keys] of Object.entries(spec.materials || {})) {
    const m = mats.get(name);
    if (!m) { errors.push(`material "${name}" ausente`); continue; }
    for (const k of keys) if (!(m.extras && k in m.extras)) errors.push(`material "${name}" sem extras.${k}`);
  }
  nodes.filter(n => n.extras?.visible_when).forEach(n => {
    if (!['lid_open', 'door_open'].includes(n.extras.visible_when)) warnings.push(`${n.name}.visible_when = "${n.extras.visible_when}" (valor novo?)`);
  });

  // Câmeras
  const cams = nodes.filter(n => n.camera != null).sort((a, b) => (a.extras?.ordem ?? 0) - (b.extras?.ordem ?? 0));
  const got = cams.map(c => c.extras?.cena);
  if (got.join() !== spec.scenes.join()) errors.push(`cenas na ordem: [${got.join(', ')}]; esperado: [${spec.scenes.join(', ')}]`);
  const ordens = cams.map(c => c.extras?.ordem);
  if (new Set(ordens).size !== ordens.length) errors.push(`ordem repetida nas câmeras: ${ordens.join(', ')}`);
  for (const c of cams) {
    const x = c.extras || {};
    const tag = `câmera ${c.name}`;
    for (const k of spec.cameraFields) if (!(k in x)) errors.push(`${tag} sem ${k}`);
    if (x.corte) for (const k of spec.whenCut || []) if (!(k in x)) errors.push(`${tag} tem corte=1 mas não tem ${k}`);
    for (const k of spec.forbidden || []) if (k in x) errors.push(`${tag}: campo ${k} não faz parte do contrato`);
    if (x.corte_plano && (!Array.isArray(x.corte_plano) || x.corte_plano.length !== 4)) errors.push(`${tag}: corte_plano não é [nx, ny, nz, d]`);
    if (spec.luz && x.luz && !spec.luz.includes(x.luz)) errors.push(`${tag}: luz "${x.luz}" fora de [${spec.luz}]`);
    if (x.alvo && (!Array.isArray(x.alvo) || x.alvo.length !== 3)) errors.push(`${tag}: alvo não é [x, y, z]`);
    if (spec.status) for (const k of ['status', 'status_antes']) if (x[k] && !spec.status.includes(x[k])) errors.push(`${tag}: ${k} "${x[k]}" desconhecido`);
    for (const k of ['status_cor', 'status_antes_cor']) if (x[k] && !/^#?[0-9a-f]{6}$/i.test(x[k])) errors.push(`${tag}: ${k} "${x[k]}" não é hex`);
    // Listas de nomes precisam existir no arquivo.
    for (const k of ['corte_excluir', 'mostrar', 'ocultar']) {
      const list = Array.isArray(x[k]) ? x[k] : String(x[k] || '').split(',').map(s => s.trim()).filter(Boolean);
      const missing = list.filter(n => !byName.has(n) && !threeNames.has(threeName(n)));
      if (missing.length) errors.push(`${tag}: ${k} cita nós inexistentes: ${missing.join(', ')}`);
    }
  }

  // Orçamento
  const b = budget(glb);
  if (b.mb > BUDGET.mb) warnings.push(`arquivo com ${b.mb.toFixed(2)} MB (orçamento ${BUDGET.mb} MB)`);
  if (b.tris > BUDGET.tris) warnings.push(`${b.tris} triângulos (orçamento ${BUDGET.tris})`);
  if (b.drawCalls > BUDGET.drawCalls) warnings.push(`${b.drawCalls} primitivas/draw calls (orçamento ${BUDGET.drawCalls})`);
  for (const im of b.images) if (Math.max(...im.size) > BUDGET.textureMax) warnings.push(`textura ${im.name} ${im.size.join('×')} (máx ${BUDGET.textureMax})`);
  return { file, errors, warnings, budget: b, cameras: cams.length, uniqueWarnings: [...new Set(warnings)] };
}

/** Diferenças que a otimização não pode introduzir. */
export function comparePreserved(outFile, srcFile) {
  const a = readGlb(srcFile).json, b = readGlb(outFile).json;
  const errors = [];
  // Igualdade estrutural: ignora a ordem das chaves e ruído de float.
  const eq = (x, y) => {
    if (typeof x === 'number' && typeof y === 'number') return Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x));
    if (x == null || y == null || typeof x !== 'object' || typeof y !== 'object') return (x ?? null) === (y ?? null);
    const kx = Object.keys(x), ky = Object.keys(y);
    return kx.length === ky.length && kx.every(k => eq(x[k], y[k]));
  };
  const near = (x, y) => (x == null && y == null) || (x && y && x.every((v, i) => Math.abs(v - y[i]) < 1e-5));
  const index = j => {
    const parent = new Map();
    j.nodes.forEach((n, i) => (n.children || []).forEach(c => parent.set(c, n.name)));
    return new Map(j.nodes.map((n, i) => [n.name, { n, parent: parent.get(i) ?? null }]));
  };
  const A = index(a), B = index(b);
  for (const [name, { n, parent }] of A) {
    const o = B.get(name);
    if (!o) { errors.push(`nó perdido: ${name}`); continue; }
    if (o.parent !== parent) errors.push(`nó ${name} mudou de pai: ${parent} → ${o.parent}`);
    if (!eq(n.extras, o.n.extras)) errors.push(`extras de ${name} mudaram`);
    if ((n.camera != null) !== (o.n.camera != null)) errors.push(`câmera de ${name} sumiu`);
    if (n.camera != null && o.n.camera != null && !eq(a.cameras[n.camera], b.cameras[o.n.camera])) errors.push(`câmera ${name} mudou`);
    // Nós sem malha guardam o transform que o site anima (dobradiças, grupos).
    if (n.mesh == null && !(near(n.translation, o.n.translation) && near(n.rotation, o.n.rotation) && near(n.scale, o.n.scale))) {
      errors.push(`transform de ${name} mudou`);
    }
  }
  for (const [name, { n, parent }] of B) {
    if (A.has(name)) continue;
    if (!name && n.mesh != null && parent) {
      errors.push(`a malha de "${parent}" foi para um nó filho sem nome: um nó com malha e filhos não pode ser quantizado. ` +
        `Correção no Blender: transformar "${parent}" em Empty e pôr a malha num objeto filho próprio.`);
    } else errors.push(`nó novo inesperado: ${name}`);
  }
  const mats = j => new Map((j.materials || []).map(m => [m.name, m]));
  const MA = mats(a), MB = mats(b);
  for (const [name, m] of MA) {
    const o = MB.get(name);
    if (!o) { errors.push(`material perdido: ${name}`); continue; }
    if (!eq(m.extras, o.extras)) errors.push(`extras do material ${name} mudaram`);
    if (m.alphaMode !== o.alphaMode || !eq(m.emissiveFactor, o.emissiveFactor)) errors.push(`material ${name} mudou`);
  }
  if (!eq(a.scenes?.[0]?.extras, b.scenes?.[0]?.extras)) errors.push('extras da cena mudaram');
  return errors;
}

export function printReport(product, r) {
  const b = r.budget;
  console.log(`\n■ ${product}  ${path.relative(process.cwd(), r.file)}`);
  console.log(`  ${b.mb.toFixed(2)} MB · ${b.tris.toLocaleString('pt-BR')} triângulos · ${b.drawCalls} draw calls · ${b.materials} materiais (${b.blend.length} alpha blend, ${b.doubleSided} dupla face) · ${r.cameras} câmeras`);
  for (const im of b.images) console.log(`  textura ${im.name}: ${im.size.join('×')} ${im.mime} ${im.kb} KB`);
  if (b.extensions.length) console.log(`  extensões: ${b.extensions.join(', ')}`);
  for (const e of r.errors) console.log(`  ✗ ${e}`);
  for (const w of r.uniqueWarnings) console.log(`  ! ${w}`);
  if (!r.errors.length) console.log('  ✓ contrato ok');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [product, fileArg, flag, against] = process.argv.slice(2);
  if (!product) { console.log('uso: node tools/check-contract.mjs <nido|pielli|zeni> [arquivo.glb] [--against bruto.glb]'); process.exit(2); }
  const file = fileArg || `public/models/${product}.glb`;
  const r = checkContract(product, file);
  printReport(product, r);
  let failed = r.errors.length > 0;
  if (flag === '--against' && against) {
    const lost = comparePreserved(file, against);
    for (const e of lost) console.log(`  ✗ preservação: ${e}`);
    if (!lost.length) console.log('  ✓ nada do contrato se perdeu em relação à origem');
    failed ||= lost.length > 0;
  }
  process.exit(failed ? 1 : 0);
}
