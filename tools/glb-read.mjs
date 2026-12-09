// Leitura crua de um .glb: JSON do glTF + chunk binário, sem decodificar
// geometria. Serve para inspecionar contrato e orçamento, inclusive de
// arquivos já comprimidos com meshopt (contagens ficam no JSON).
import fs from 'node:fs';

export function readGlb(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file} não é um GLB`);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen + 8;
  const bin = buf.length > binStart ? buf.subarray(binStart) : Buffer.alloc(0);
  return { file, bytes: buf.length, json, bin };
}

/** Mesmo saneamento de nomes que o GLTFLoader aplica (PropertyBinding.sanitizeNodeName). */
export function threeName(name) {
  return String(name).replace(/\s/g, '_').replace(/[[\]\.:\/]/g, '');
}

export function imageSize(bytes) {
  const b = bytes;
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)]; // PNG
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b[0] === 0xff && b[1] === 0xd8) { // JPEG: procura o SOF
    let i = 2;
    while (i < b.length) {
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return [0, 0];
}

/** Resumo de orçamento: triângulos, primitivas (≈ draw calls), materiais, texturas. */
export function budget({ json: j, bin, bytes }) {
  let tris = 0, prims = 0;
  const meshTris = (j.meshes || []).map(m => m.primitives.reduce((t, p) => {
    const pos = j.accessors[p.attributes.POSITION];
    const n = p.indices != null ? j.accessors[p.indices].count : pos.count;
    return t + ((p.mode ?? 4) === 4 ? n / 3 : 0);
  }, 0));
  for (const n of j.nodes || []) {
    if (n.mesh == null) continue;
    tris += meshTris[n.mesh];
    prims += j.meshes[n.mesh].primitives.length;
  }
  const mats = j.materials || [];
  const images = (j.images || []).map(im => {
    const bv = j.bufferViews[im.bufferView];
    const data = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    return { name: im.name, mime: im.mimeType, kb: Math.round(bv.byteLength / 1024), size: imageSize(data) };
  });
  return {
    mb: bytes / 1024 / 1024,
    tris: Math.round(tris),
    drawCalls: prims,
    materials: mats.length,
    blend: mats.filter(m => m.alphaMode === 'BLEND').map(m => m.name),
    doubleSided: mats.filter(m => m.doubleSided).length,
    images,
    extensions: j.extensionsUsed || [],
  };
}
