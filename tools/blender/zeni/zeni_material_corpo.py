import bpy
import numpy as np
from mathutils import Vector

PRODUCT = "ZENI_produto"

COR = None
RUGOSIDADE = 0.68
ESPECULAR = 0.35
SHEEN = 0.35
SHEEN_RUGOSIDADE = 0.55
GRAO = True
GRAO_TAMANHO = 15.0
GRAO_FINURA = 4.0
GRAO_FORCA = 0.15
GRAO_RESOLUCAO = 512
UV_NOME = "ZENI_uv_grao"
IMG_NOME = "ZENI_grao_silicone"


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c], 1.0)


def grain_image():
    n = GRAO_RESOLUCAO
    rng = np.random.default_rng(7)
    h = rng.standard_normal((n, n))
    f = np.fft.fftfreq(n)
    fx, fy = np.meshgrid(f, f)
    sig = 1.0 / (2 * np.pi * GRAO_FINURA)
    h = np.real(np.fft.ifft2(np.fft.fft2(h) * np.exp(-0.5 * (fx ** 2 + fy ** 2) / sig ** 2)))
    h /= np.abs(h).max()
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
    s = GRAO_FORCA * 4.0
    nx, ny, nz = -gx * s, -gy * s, np.ones_like(h)
    ln = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
    rgba = np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5, np.ones_like(h)], -1).astype(np.float32)
    old = bpy.data.images.get(IMG_NOME)
    if old:
        bpy.data.images.remove(old)
    img = bpy.data.images.new(IMG_NOME, n, n, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(rgba.ravel())
    img.file_format = "PNG"
    img.pack()
    return img


def box_uv(ob):
    me = ob.data
    uv = me.uv_layers.get(UV_NOME) or me.uv_layers.new(name=UV_NOME)
    me.uv_layers.active = uv
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    data = np.empty(len(me.loops) * 2)
    for p in me.polygons:
        ax = int(np.argmax(np.abs(p.normal)))
        a, b = [i for i in range(3) if i != ax]
        for li in p.loop_indices:
            v = co[me.loops[li].vertex_index]
            data[2 * li] = v[a] / GRAO_TAMANHO
            data[2 * li + 1] = v[b] / GRAO_TAMANHO
    uv.data.foreach_set("uv", data)


def main():
    prod = bpy.data.objects[PRODUCT]
    m = next((s.material for s in prod.material_slots if s.material), None)
    if m is None:
        m = bpy.data.materials.new("ZENI_material")
        prod.data.materials.append(m)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    for n in [n for n in nt.nodes if n.name.startswith("ZENI_grao")]:
        nt.nodes.remove(n)
    if COR:
        b.inputs["Base Color"].default_value = lin(COR)
    b.inputs["Metallic"].default_value = 0.0
    b.inputs["Roughness"].default_value = RUGOSIDADE
    b.inputs["Specular IOR Level"].default_value = ESPECULAR
    b.inputs["Coat Weight"].default_value = 0.0
    b.inputs["Sheen Weight"].default_value = 1.0 if SHEEN > 0 else 0.0
    b.inputs["Sheen Roughness"].default_value = SHEEN_RUGOSIDADE
    b.inputs["Sheen Tint"].default_value = (SHEEN, SHEEN, SHEEN, 1.0)
    if GRAO:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.name = "ZENI_grao_textura"
        tex.image = grain_image()
        tex.location = (b.location.x - 600, b.location.y - 400)
        uvn = nt.nodes.new("ShaderNodeUVMap")
        uvn.name = "ZENI_grao_uv"
        uvn.uv_map = UV_NOME
        uvn.location = (tex.location.x - 250, tex.location.y)
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.name = "ZENI_grao_normal"
        nm.uv_map = UV_NOME
        nm.inputs["Strength"].default_value = 1.0
        nm.location = (b.location.x - 250, b.location.y - 400)
        nt.links.new(uvn.outputs["UV"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
        for ob in bpy.data.objects:
            if ob.type == "MESH" and any(s.material == m for s in ob.material_slots):
                box_uv(ob)
    else:
        for l in list(b.inputs["Normal"].links):
            nt.links.remove(l)
    print("[ZENI] material do corpo: %s, rugosidade %.2f, grao %s" % (m.name, RUGOSIDADE, "sim" if GRAO else "nao"))


main()