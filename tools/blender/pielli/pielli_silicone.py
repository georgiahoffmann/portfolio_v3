import bpy
import bmesh
import math
from mathutils import Vector

SILICONE = ["Silicone_Leitoso_Borda", "Silicone_Translucido", "Capa_Protetora"]
COR_SILICONE = "DF9FAF"
RUGOSIDADE = 0.55

GRADIENTE = True
GRADIENTE_CENTRO = (0.0, 0.0)
GRADIENTE_ESCALA = 1.0
GRADIENTE_SUAVIDADE = 1.0
GRADIENTE_CORES = [
    {"cor": "F787A4", "posicao": 0.0, "forca": 1.0, "largura": 0.30},
    {"cor": "DF9FAF", "posicao": 0.45, "forca": 0.8, "largura": 0.25},
    {"cor": "F9D3DE", "posicao": 0.75, "forca": 0.9, "largura": 0.25},
    {"cor": "FFF4F7", "posicao": 1.0, "forca": 1.0, "largura": 0.25},
]
TRANSMISSAO = 1.0
IOR = 1.41

PASTEL = {
    "Botao_iniciar_teste": "F2A9B8",
    "Capa_Aba": "F2A9B8",
    "Pelicula": "C4DCF2",
    "Alergeno": "F6D2A6",
}

LED = "LED"
LED_COR = "EDF659"
LED_FORCA = 25.0
GLOW = True
GLOW_FORCA = 0.7
GLOW_TAMANHO = 0.6
GLOW_LIMIAR = 1.0
GRUPO_GLOW = "Pielli_glow"


ROOT = "Pielli_Patch"
FLANGE = "Patch_Flange_Silicone_Leitoso"
CUPULA = "Patch_Cupula_Silicone_Translucido"
ALVO = "Pielli_Alvo"

LARGURA = 50.0
PETALAS = 8
PETALA_PROFUNDIDADE = 0.3
PETALA_ARREDONDAMENTO = 0.85

CENTRO_RAIO = 5.3
CENTRO_ALTURA = 5.5
CENTRO_ARREDONDAMENTO = 0.8
CENTRO_PAREDE = 0.8

VISTA_EXPLODIDA = False
EXPLOSAO = 1.0

EXPLODIDA_PADRAO = {
    "Patch_Capa_Protetora": -15.0, "Patch_Capa_Protetora_Aba": -15.0, "Patch_Camada_Alergeno": -12.0,
    "Patch_Microagulhas": -9.0, "Patch_Microagulhas_Base": -9.0, "Patch_Pelicula_Protetora": -5.4,
    "Patch_Bateria": 3.6, "Patch_Bateria_Isolante": 3.6, "Patch_Bateria_Negativo": 3.6, "Patch_Bateria_Sinal": 3.6,
    "Patch_Microchip": 7.2, "Patch_LED": 9.6, "Patch_Botao": 12.0, "Patch_Cupula_Silicone_Translucido": 18.0,
}
EPS = 0.0001


def contorno(n):
    a = max(0.0, min(1.0, PETALA_ARREDONDAMENTO))
    forma = 2.0 - 1.4 * a
    k = int(round(2 + 10.5 * a))
    notch = 1.0 - PETALA_PROFUNDIDADE
    raw = []
    for i in range(n):
        th = 2 * math.pi * i / n
        c = abs(math.cos(PETALAS / 2 * (th - math.pi / 2))) ** forma
        raw.append(notch + (1 - notch) * c)
    r = [sum(raw[(i + j) % n] for j in range(-k, k + 1)) / (2 * k + 1) for i in range(n)]
    pts = [(r[i] * math.cos(2 * math.pi * i / n), r[i] * math.sin(2 * math.pi * i / n)) for i in range(n)]
    span = 0.0
    for deg in range(180):
        dx, dy = math.cos(math.radians(deg)), math.sin(math.radians(deg))
        p = [x * dx + y * dy for x, y in pts]
        span = max(span, max(p) - min(p))
    s = LARGURA / span
    return [x * s for x in r]


def original(obj, key):
    me = bpy.data.meshes.get(key)
    if me is None:
        me = obj.data.copy()
        me.name = key
        me.use_fake_user = True
    return me


def flange():
    obj = bpy.data.objects.get(FLANGE)
    if obj is None:
        return "sem flange"
    src = original(obj, FLANGE + "_original")
    n = 720
    co = [v.co.copy() for v in src.vertices]
    r_in0 = min(math.hypot(c.x, c.y) for c in co)
    r0 = [0.0] * n
    for c in co:
        i = int(round(math.atan2(c.y, c.x) / (2 * math.pi) * n)) % n
        r0[i] = max(r0[i], math.hypot(c.x, c.y))
    for i in range(n):
        if r0[i] == 0.0:
            r0[i] = r0[i - 1]
    r1 = contorno(n)
    r_in1 = CENTRO_RAIO
    me = obj.data
    if me.name == src.name:
        me = src.copy()
        obj.data = me
    for v, c in zip(me.vertices, co):
        th = math.atan2(c.y, c.x)
        f = th / (2 * math.pi) * n
        i0 = int(math.floor(f)) % n
        w = f - math.floor(f)
        R0 = r0[i0] * (1 - w) + r0[(i0 + 1) % n] * w
        R1 = r1[i0] * (1 - w) + r1[(i0 + 1) % n] * w
        r = math.hypot(c.x, c.y)
        t = (r - r_in0) / max(R0 - r_in0, EPS)
        rn = r_in1 + t * (R1 - r_in1)
        v.co = (math.cos(th) * rn, math.sin(th) * rn, c.z)
    me.update()
    return "%d petalas" % PETALAS


def superelipse(R, H, p, n=48):
    pts = []
    for k in range(n + 1):
        a = math.pi / 2 * k / n
        c, s = math.cos(a), math.sin(a)
        x = R * (abs(c) ** (2 / p))
        z = H * (abs(s) ** (2 / p))
        pts.append((x, z))
    return pts


def cupula():
    obj = bpy.data.objects.get(CUPULA)
    if obj is None:
        return "sem cupula", 0
    original(obj, CUPULA + "_original")
    a = max(0.0, min(1.0, CENTRO_ARREDONDAMENTO))
    p = 2.0 + (1.0 - a) * 8.0
    R, H, w = CENTRO_RAIO, CENTRO_ALTURA, CENTRO_PAREDE
    outer = superelipse(R, H, p)
    inner = superelipse(R - w, H - w, p)
    prof = outer + list(reversed(inner))
    bm = bmesh.new()
    seg = 96
    rings = []
    for x, z in prof:
        if x < 1e-6:
            pole = bm.verts.new((0.0, 0.0, z))
            rings.append([pole] * seg)
            continue
        rings.append([bm.verts.new((x * math.cos(2 * math.pi * j / seg), x * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)])
    rings.append(rings[0])
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        for j in range(seg):
            q = []
            for v in (A[j], A[(j + 1) % seg], B[(j + 1) % seg], B[j]):
                if v not in q:
                    q.append(v)
            if len(q) >= 3:
                try:
                    bm.faces.new(q)
                except ValueError:
                    pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(CUPULA)
    bm.to_mesh(me)
    bm.free()
    for m in obj.data.materials:
        me.materials.append(m)
    me.shade_smooth()
    old = obj.data
    obj.data = me
    if old.users == 0 and not old.use_fake_user:
        bpy.data.meshes.remove(old)
    me.name = CUPULA
    ri, hi = R - w, H - w
    bate = []
    for o in bpy.data.objects:
        if o.type != "MESH" or not o.name.startswith(("Patch_Bateria", "Patch_Microchip", "Patch_LED", "Patch_Botao")):
            continue
        for v in o.data.vertices:
            r = math.hypot(v.co.x, v.co.y)
            if v.co.z < 0.05:
                continue
            if (r / ri) ** p + (v.co.z / hi) ** p > 1.0:
                bate.append(o.name)
                break
    return "cupula R %.1f H %.1f" % (R, H), bate


def explodir():
    root = bpy.data.objects.get(ROOT)
    if root is None:
        return "sem raiz"
    for o in root.children:
        if "z_explodida" not in o.keys():
            z = o.location.z
            if abs(z) < EPS:
                z = next((v for k, v in EXPLODIDA_PADRAO.items() if o.name.startswith(k)), 0.0)
            o["z_explodida"] = z
        o.location.z = o["z_explodida"] * EXPLOSAO if VISTA_EXPLODIDA else 0.0
    alvo = bpy.data.objects.get(ALVO)
    if alvo:
        if "loc_explodida" not in alvo.keys():
            alvo["loc_explodida"] = list(alvo.location)
        bpy.context.view_layer.update()
        if VISTA_EXPLODIDA and abs(EXPLOSAO - 1.0) < EPS:
            alvo.location = alvo["loc_explodida"]
        else:
            pts = [o.matrix_world @ Vector(c) for o in root.children if o.type == "MESH" for c in o.bound_box]
            lo = Vector([min(p[i] for p in pts) for i in range(3)])
            hi = Vector([max(p[i] for p in pts) for i in range(3)])
            alvo.location = (lo + hi) / 2
    return "explodida" if VISTA_EXPLODIDA else "montada"


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1.0)


def bsdf(m):
    m.use_nodes = True
    return next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)


def gradiente(nt, alvo):
    ref = bpy.data.objects.get(FLANGE)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-1500, 0)
    if ref:
        tc.object = ref
    flat = nt.nodes.new("ShaderNodeVectorMath")
    flat.operation = "MULTIPLY"
    flat.inputs[1].default_value = (1.0, 1.0, 0.0)
    flat.location = (-1350, 0)
    nt.links.new(tc.outputs["Object"], flat.inputs[0])
    raio = LARGURA / 2 * GRADIENTE_ESCALA
    dist = nt.nodes.new("ShaderNodeVectorMath")
    dist.operation = "DISTANCE"
    dist.inputs[1].default_value = (GRADIENTE_CENTRO[0] * LARGURA / 2, GRADIENTE_CENTRO[1] * LARGURA / 2, 0.0)
    dist.location = (-1200, 0)
    nt.links.new(flat.outputs[0], dist.inputs[0])
    soma_c = None
    soma_w = None
    for i, g in enumerate(GRADIENTE_CORES):
        y0 = -300 * i
        sub = nt.nodes.new("ShaderNodeMath")
        sub.operation = "SUBTRACT"
        sub.inputs[1].default_value = g["posicao"] * raio
        sub.location = (-1050, y0)
        nt.links.new(dist.outputs["Value"], sub.inputs[0])
        ab = nt.nodes.new("ShaderNodeMath")
        ab.operation = "ABSOLUTE"
        ab.location = (-900, y0)
        nt.links.new(sub.outputs[0], ab.inputs[0])
        q = nt.nodes.new("ShaderNodeMath")
        q.operation = "DIVIDE"
        q.inputs[1].default_value = max(g["largura"] * raio * GRADIENTE_SUAVIDADE, EPS)
        q.location = (-750, y0)
        nt.links.new(ab.outputs[0], q.inputs[0])
        p2 = nt.nodes.new("ShaderNodeMath")
        p2.operation = "POWER"
        p2.inputs[1].default_value = 2.0
        p2.location = (-600, y0)
        nt.links.new(q.outputs[0], p2.inputs[0])
        ng = nt.nodes.new("ShaderNodeMath")
        ng.operation = "MULTIPLY"
        ng.inputs[1].default_value = -1.0
        ng.location = (-450, y0)
        nt.links.new(p2.outputs[0], ng.inputs[0])
        ex = nt.nodes.new("ShaderNodeMath")
        ex.operation = "EXPONENT"
        ex.location = (-300, y0)
        nt.links.new(ng.outputs[0], ex.inputs[0])
        w = nt.nodes.new("ShaderNodeMath")
        w.operation = "MULTIPLY"
        w.inputs[1].default_value = max(g["forca"], 0.0)
        w.location = (-150, y0)
        nt.links.new(ex.outputs[0], w.inputs[0])
        c = nt.nodes.new("ShaderNodeVectorMath")
        c.operation = "SCALE"
        c.inputs[0].default_value = lin(g["cor"])[:3]
        c.location = (0, y0)
        nt.links.new(w.outputs[0], c.inputs["Scale"])
        if soma_c is None:
            soma_c, soma_w = c.outputs[0], w.outputs[0]
        else:
            ac = nt.nodes.new("ShaderNodeVectorMath")
            ac.operation = "ADD"
            ac.location = (150, y0)
            nt.links.new(soma_c, ac.inputs[0])
            nt.links.new(c.outputs[0], ac.inputs[1])
            aw = nt.nodes.new("ShaderNodeMath")
            aw.operation = "ADD"
            aw.location = (150, y0 - 150)
            nt.links.new(soma_w, aw.inputs[0])
            nt.links.new(w.outputs[0], aw.inputs[1])
            soma_c, soma_w = ac.outputs[0], aw.outputs[0]
    e = nt.nodes.new("ShaderNodeMath")
    e.operation = "ADD"
    e.inputs[1].default_value = 1e-4
    e.location = (300, -200)
    nt.links.new(soma_w, e.inputs[0])
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "DIVIDE"
    inv.inputs[0].default_value = 1.0
    inv.location = (450, -200)
    nt.links.new(e.outputs[0], inv.inputs[1])
    fin = nt.nodes.new("ShaderNodeVectorMath")
    fin.operation = "SCALE"
    fin.location = (600, -100)
    nt.links.new(soma_c, fin.inputs[0])
    nt.links.new(inv.outputs[0], fin.inputs["Scale"])
    nt.links.new(fin.outputs[0], alvo)


def silicone(m):
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (1100, 0)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.location = (800, 0)
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    b.inputs["Base Color"].default_value = lin(COR_SILICONE)
    if GRADIENTE and GRADIENTE_CORES:
        gradiente(nt, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = RUGOSIDADE
    b.inputs["Transmission Weight"].default_value = TRANSMISSAO
    b.inputs["IOR"].default_value = IOR
    b.inputs["Alpha"].default_value = 1.0
    b.inputs["Metallic"].default_value = 0.0
    if hasattr(m, "surface_render_method"):
        m.surface_render_method = "DITHERED"
    if hasattr(m, "use_transparency_overlap"):
        m.use_transparency_overlap = True


def glow(scn):
    if not GLOW:
        return "desligado"
    g = getattr(scn, "compositing_node_group", None)
    if g is not None and g.name != GRUPO_GLOW:
        return "ja existe outro compositor (%s), nao mexi" % g.name
    g = bpy.data.node_groups.get(GRUPO_GLOW) or bpy.data.node_groups.new(GRUPO_GLOW, "CompositorNodeTree")
    g.nodes.clear()
    if not any(i.item_type == "SOCKET" and i.in_out == "OUTPUT" for i in g.interface.items_tree):
        g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = g.nodes.new("CompositorNodeRLayers")
    rl.location = (-400, 0)
    gl = g.nodes.new("CompositorNodeGlare")
    gl.inputs["Type"].default_value = "Bloom"
    gl.inputs["Threshold"].default_value = GLOW_LIMIAR
    gl.inputs["Strength"].default_value = GLOW_FORCA
    gl.inputs["Size"].default_value = GLOW_TAMANHO
    out = g.nodes.new("NodeGroupOutput")
    out.location = (300, 0)
    g.links.new(rl.outputs["Image"], gl.inputs["Image"])
    g.links.new(gl.outputs["Image"], out.inputs[0])
    scn.compositing_node_group = g
    scn.render.use_compositing = True
    return "bloom ligado"


def main():
    scn = bpy.context.scene
    feitos = []
    for name in SILICONE:
        m = bpy.data.materials.get(name)
        if m:
            silicone(m)
            feitos.append(name)
    for name, hexc in PASTEL.items():
        m = bpy.data.materials.get(name)
        b = bsdf(m) if m else None
        if b:
            b.inputs["Base Color"].default_value = lin(hexc)
            feitos.append(name)
    m = bpy.data.materials.get(LED)
    b = bsdf(m) if m else None
    if b:
        if LED_COR:
            b.inputs["Base Color"].default_value = lin(LED_COR)
        b.inputs["Emission Color"].default_value = tuple(b.inputs["Base Color"].default_value)
        b.inputs["Emission Strength"].default_value = LED_FORCA
    if hasattr(scn, "eevee") and hasattr(scn.eevee, "use_raytracing"):
        scn.eevee.use_raytracing = True
    fl = flange()
    cp, bate = cupula()
    ex = explodir()
    print("[PIELLI] materiais: %s | %s" % (", ".join(feitos), glow(scn)))
    print("[PIELLI] forma: %s, %s, vista %s" % (fl, cp, ex))
    if bate:
        print("[PIELLI] atencao: %s encosta na parede da cupula; aumente CENTRO_RAIO ou CENTRO_ALTURA, ou diminua CENTRO_PAREDE" % ", ".join(bate))


main()