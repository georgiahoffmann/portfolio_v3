import bpy
import bmesh
import math
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

SILICONE = ["Silicone_Leitoso_Borda", "Silicone_Translucido", "Capa_Protetora"]
COR_SILICONE = "DF9FAF"
NOME_MIOLO = "Silicone_Miolo"
COR_MIOLO = "DE7E99"
GRADIENTE_MIOLO = False
RUGOSIDADE = 0.65

GRADIENTE = True
GRADIENTE_CENTRO = (0.0, 0.0)
GRADIENTE_ESCALA = 1.0
GRADIENTE_SUAVIDADE = 0.78
GRADIENTE_CORES = [
    {"cor": "F787A4", "posicao": 0.0, "forca": 0.8, "largura": 0.30},
    {"cor": "CC6A84", "posicao": 0.45, "forca": 1.6, "largura": 0.25},
    {"cor": "F9D3DE", "posicao": 0.75, "forca": 1.2, "largura": 0.25},
    {"cor": "FFF4F7", "posicao": 1.0, "forca": 1.0, "largura": 0.25},
]
TRANSMISSAO = 0.75
IOR = 1.41
SUBSURFACE = 0.2
SUBSURFACE_RAIO = (1.0, 0.45, 0.4)
SUBSURFACE_ESCALA = 0.8

PASTEL = {
    "Botao_iniciar_teste": "F2A9B8",
    "Capa_Aba": "F2A9B8",
    "Pelicula": "C4DCF2",
    "Alergeno": "F6D2A6",
}

STATUS_CORES = {
    "pareando": "8EC5FF",
    "aplicar": "FFF4EC",
    "medindo": "F7A8C4",
    "pronto": "B4DB51",
    "atencao": "FFB347",
}
STATUS = "pronto"
LED_COR = STATUS_CORES[STATUS]
LED_FORCA = 2.5
GLOW = True
GLOW_FORCA = 0.4
GLOW_TAMANHO = 0.2
GLOW_LIMIAR = 0.4
GRUPO_GLOW = "Pielli_glow"


ROOT = "Pielli_Patch"
FLANGE = "Patch_Flange_Silicone_Leitoso"
CUPULA = "Patch_Cupula_Silicone_Translucido"
ALVO = "Pielli_Alvo"

LARGURA = 50.0
PETALAS = 8
PETALA_PROFUNDIDADE = 0.3
PETALA_ARREDONDAMENTO = 0.85

CENTRO_RAIO = 4.2
CENTRO_ALTURA = 4.2
CENTRO_ARREDONDAMENTO = 0.8
CENTRO_PAREDE = 0.8


EPS = 0.0001

# ---------------- ELETRONICA v2: anel + poke-and-patch ----------------
NOVA_ELETRONICA = True
PREFIXO = "PieliHW_"
ANTIGOS = ("Patch_Camada_Alergeno", "Patch_Microagulhas", "Patch_Bateria", "Patch_Microchip", "Patch_LED", "Patch_Botao")
Z_BASE_AJUSTE = 0.0
ENCAIXAR = True
FOLGA_SILICONE = 0.15

PONTOS = 8
ANEL_RAIO = 10.0
ANEL_FASE = 0.0
CONTROLE_POS = 0
CONTROLE_NEG = 4
FURO_RAIO = 2.1
GEL_RAIO = 3.1
GEL_ESPESSURA = 0.3
COR_GEL = "F6D2A6"
COR_GEL_POS = "F2A0B6"
COR_GEL_NEG = "D6E6F2"

FLEX_RAIO = 18.2
FLEX_ESPESSURA = 0.12
COR_FLEX = "FFFFFF"
FLEX_TRANSMISSAO = 1.0
FLEX_RUGOSIDADE = 0.08
COR_TRILHA = "C8CCD2"
BARRAMENTO_RAIO = 12.55

AGULHAS_GRADE = 4
AGULHA_PASSO = 0.6
AGULHA_COMPRIMENTO = 0.6
AGULHA_RAIO = 0.14
AGULHA_FOLGA = 0.15

PLACA_RAIO = 12.3
PLACA_ESPESSURA = 0.5

MOLAS = 4
MOLA_ABERTURA = 16.0
MOLA_RAIO = 11.5
MOLA_LARGURA = 0.8
MOLA_ESPESSURA = 0.12

DOME_RAIO = 3.0
DOME_ALTURA = 0.5
DOME_ESPESSURA = 0.08
DOME_TRANSLUCIDO = True

LEDS_CENTRO = 8
LED_CENTRO_RAIO = 6.2
LED_CENTRO_TAMANHO = (1.0, 1.0, 0.3)
PLACA_REBAIXO_RAIO = 7.4
PLACA_REBAIXO = 0.4
DIFUSOR = False
DIFUSOR_RAIO_INT = 4.1
DIFUSOR_RAIO_EXT = 7.0
DIFUSOR_FORCA = 1.5

ICONE = "power"
ICONE_TAMANHO = 2.0
ICONE_TRACO = 0.15
ICONE_FORCA = 1.5
ICONE_COR_APAGADO = "E3AABB"
PINO_RAIO = 1.8
MASCARA = False
MASCARA_ESPESSURA = 0.1
COR_MASCARA = "E3AABB"

BATERIA_ANGULO = 0.0
BATERIA_ABERTURA = 70.0
BATERIA_RAIO_INT = 13.2
BATERIA_RAIO_EXT = 17.6
BATERIA_ESPESSURA = 0.5
COR_BATERIA = "A7ABB2"

ANTENA_INICIO = 172.0
ANTENA_FIM = 218.0
ANTENA_RAIO_INT = 14.0
ANTENA_RAIO_EXT = 17.6

LINER = True
LINER_ESPESSURA = 0.08
COR_LINER = "C4DCF2"
LINER_TRANSMISSAO = 0.6
LINER_ABA_ANGULO = 270.0
LINER_ABA_COMPRIMENTO = 6.0
LINER_ABA_LARGURA = 7.0

MARCACOES = True
MARCACOES_TEXTO = {
    "SoC_BLE": "N52832\nQFAAE0\n2347BC",
    "AFE_AD5940": "AD5940\nBCBZ\n#2331",
    "Mux_1": "ADG708\nBCPZ\n2318",
    "Mux_2": "ADG708\nBCPZ\n2318",
    "Cristal": "32.000\nK2341",
    "Bateria_Fina": "Li-MnO2  3V  30mAh",
}
COR_MARCACAO = "A9ABAE"
COR_MARCACAO_METAL = "4A4E53"

COMPONENTES = [
    ("Mux_1", 55, 15.4, 3.0, 3.0, 0.6, "chip"),
    ("AFE_AD5940", 90, 15.4, 4.2, 3.6, 0.6, "chip"),
    ("Cristal", 120, 15.4, 1.6, 2.0, 0.5, "metal"),
    ("SoC_BLE", 145, 15.4, 3.5, 3.5, 0.6, "chip"),
    ("Mux_2", 300, 15.4, 3.0, 3.0, 0.6, "chip"),
]
PASSIVOS = [(73, 15.4, 0.0), (107, 16.6, 0.0), (107, 14.2, 0.0), (160, 15.4, 0.0),
            (240, 15.4, 0.0), (270, 16.4, 0.0), (270, 14.4, 0.0)]

VISTA_EXPLODIDA = True
EXPLOSAO = 1.0
EXPLODIDA = {
    "Patch_Capa_Protetora": -13.0,
    "Patch_Pelicula_Protetora": -10.0,
    PREFIXO + "Liner": -10.0,
    PREFIXO + "Gel": -6.5,
    PREFIXO + "Eletrodos": -3.5,
    PREFIXO: 0.0,
    PREFIXO + "Agulhas": 4.0,
    PREFIXO + "Placa": 6.5,
    PREFIXO + "SnapDome": 14.0,
    PREFIXO + "Icone": 16.0,
    PREFIXO + "Cupula_Icone": 19.0,
    "Patch_Flange": 12.0,
    "Patch_Cupula": 19.0,
}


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




def torno(bm, prof, seg=96, cx=0.0, cy=0.0, z0=0.0):
    rings = []
    for x, z in prof:
        if x < 1e-6:
            pole = bm.verts.new((cx, cy, z0 + z))
            rings.append([pole] * seg)
            continue
        rings.append([bm.verts.new((cx + x * math.cos(2 * math.pi * j / seg), cy + x * math.sin(2 * math.pi * j / seg), z0 + z)) for j in range(seg)])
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


def cupula():
    obj = bpy.data.objects.get(CUPULA)
    if obj is None:
        return "sem cupula"
    original(obj, CUPULA + "_original")
    a = max(0.0, min(1.0, CENTRO_ARREDONDAMENTO))
    p = 2.0 + (1.0 - a) * 8.0
    R, H, w = CENTRO_RAIO, CENTRO_ALTURA, CENTRO_PAREDE
    prof = superelipse(R, H, p) + list(reversed(superelipse(R - w, H - w, p)))
    bm = bmesh.new()
    torno(bm, prof)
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
    return "cupula R %.1f H %.1f" % (R, H)


def m4(cx, cy, z, ang=0.0, sx=1.0, sy=1.0, sz=1.0):
    return Matrix.Translation((cx, cy, z)) @ Matrix.Rotation(ang, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))


def caixa(bm, cx, cy, z, sx, sy, sz, ang=0.0):
    bmesh.ops.create_cube(bm, size=1.0, matrix=m4(cx, cy, z + sz / 2, ang, sx, sy, sz))


def cilindro(bm, cx, cy, z, r, h, seg=48):
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r, depth=h,
                          matrix=Matrix.Translation((cx, cy, z + h / 2)))


def arco(bm, cx, cy, z, rin, rout, h, a0=0.0, a1=2 * math.pi, seg=64):
    fechado = abs((a1 - a0) - 2 * math.pi) < 1e-6
    n = seg if fechado else seg + 1
    rings = []
    for r, zz in ((rin, z), (rout, z), (rout, z + h), (rin, z + h)):
        rings.append([bm.verts.new((cx + r * math.cos(a0 + (a1 - a0) * k / seg), cy + r * math.sin(a0 + (a1 - a0) * k / seg), zz)) for k in range(n)])
    for i in range(4):
        A, B = rings[i], rings[(i + 1) % 4]
        for k in range(seg):
            k2 = (k + 1) % n
            bm.faces.new((A[k], A[k2], B[k2], B[k]))
    if not fechado:
        bm.faces.new([rings[i][0] for i in range(4)])
        bm.faces.new([rings[i][-1] for i in reversed(range(4))])


def polar(a_deg, r, t=0.0):
    a = math.radians(a_deg)
    return (r * math.cos(a) - t * math.sin(a), r * math.sin(a) + t * math.cos(a))


def traco(bm, p0, p1, z, w, h):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    caixa(bm, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z, math.hypot(dx, dy) + w, w, h, math.atan2(dy, dx))


def agulha(bm, cx, cy, z, r, L, seg=12):
    ponta = bm.verts.new((cx, cy, z - L))
    anel = [bm.verts.new((cx + r * math.cos(2 * math.pi * k / seg), cy + r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)]
    for k in range(seg):
        bm.faces.new((anel[k], anel[(k + 1) % seg], ponta))
    bm.faces.new(list(reversed(anel)))


def material(nome, cor, rug=0.5, metal=0.0, trans=0.0, ior=1.45, emis=0.0):
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    b = bsdf(m)
    if b is None:
        nt = m.node_tree
        out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None) or nt.nodes.new("ShaderNodeOutputMaterial")
        b = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    c = lin(cor)
    b.inputs["Base Color"].default_value = c
    b.inputs["Roughness"].default_value = rug
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["IOR"].default_value = ior
    if emis > 0:
        b.inputs["Emission Color"].default_value = c
        b.inputs["Emission Strength"].default_value = emis
    if trans > 0 and hasattr(m, "surface_render_method"):
        m.surface_render_method = "DITHERED"
    return m


def criar(nome, bm, mat, ref, suave=False):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(PREFIXO + nome)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    if suave:
        me.shade_smooth()
    obj = bpy.data.objects.new(PREFIXO + nome, me)
    for c in ref.users_collection:
        c.objects.link(obj)
    obj.parent = ref.parent
    obj.matrix_parent_inverse = ref.matrix_parent_inverse.copy()
    obj.rotation_mode = ref.rotation_mode
    obj.rotation_euler = ref.rotation_euler.copy()
    obj.rotation_quaternion = ref.rotation_quaternion.copy()
    obj.scale = ref.scale.copy()
    obj.location = (ref.location.x, ref.location.y, 0.0)
    return obj


def limpar():
    for o in list(bpy.data.objects):
        if o.name.startswith(PREFIXO):
            me = o.data
            bpy.data.objects.remove(o)
            if me is not None and me.users == 0:
                bpy.data.meshes.remove(me)


def antigos(visivel):
    n = 0
    for o in bpy.data.objects:
        if o.name.startswith(ANTIGOS):
            o.hide_viewport = not visivel
            o.hide_render = not visivel
            n += 1
    return n


def rampa(bm, a0, a1, r, w, h, z0, z1, seg=24):
    rings = []
    for k in range(seg + 1):
        t = k / seg
        a = a0 + (a1 - a0) * t
        z = z0 + (z1 - z0) * (3 * t * t - 2 * t * t * t)
        c, s = math.cos(a), math.sin(a)
        rings.append([bm.verts.new(((r - w / 2) * c, (r - w / 2) * s, z)), bm.verts.new(((r + w / 2) * c, (r + w / 2) * s, z)),
                      bm.verts.new(((r + w / 2) * c, (r + w / 2) * s, z + h)), bm.verts.new(((r - w / 2) * c, (r - w / 2) * s, z + h))])
    for k in range(seg):
        A, B = rings[k], rings[k + 1]
        for i in range(4):
            bm.faces.new((A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]))
    bm.faces.new(rings[0])
    bm.faces.new(list(reversed(rings[-1])))


def icone_formas(nome):
    if nome == "flor":
        n = 240
        pts = []
        for k in range(n):
            t = 2 * math.pi * k / n
            r = 0.5 * (0.68 + 0.32 * abs(math.cos(PETALAS / 2 * t)) ** 0.7)
            pts.append((r * math.cos(t + math.pi / PETALAS), r * math.sin(t + math.pi / PETALAS)))
        return [("traco", pts, True), ("disco", 0.0, 0.0, 0.11)]
    if nome == "power":
        rc = ICONE_TRACO / 2 / ICONE_TAMANHO
        R, abertura, n = 0.36, math.radians(40), 120
        arco_pts = []
        for k in range(n + 1):
            t = math.pi / 2 + abertura + (2 * math.pi - 2 * abertura) * k / n
            arco_pts.append((R * math.cos(t), R * math.sin(t) - 0.04))
        haste = [(0.0, 0.04), (0.0, 0.46)]
        pontas = [arco_pts[0], arco_pts[-1]] + haste
        return [("traco", arco_pts, False), ("traco", haste, False)] + [("disco", x, y, rc) for x, y in pontas]
    if nome == "gota":
        n = 200
        pts = []
        for k in range(n):
            t = 2 * math.pi * k / n
            pts.append((0.36 * math.sin(t) * abs(math.sin(t / 2)), 0.5 * math.cos(t) - 0.05))
        return [("traco", pts, True)]
    if nome == "check":
        return [("traco", [(-0.38, 0.0), (-0.1, -0.28), (0.4, 0.3)], False)]
    if nome == "pulso":
        return [("traco", [(-0.5, 0.0), (-0.2, 0.0), (-0.08, 0.3), (0.05, -0.35), (0.17, 0.1), (0.25, 0.0), (0.5, 0.0)], False)]
    if nome == "mais":
        return [("traco", [(-0.4, 0.0), (0.4, 0.0)], False), ("traco", [(0.0, -0.4), (0.0, 0.4)], False)]
    return []


def reamostrar(pts, fechado, passo):
    seq = pts + [pts[0]] if fechado else pts
    out = []
    for i in range(len(seq) - 1):
        (x0, y0), (x1, y1) = seq[i], seq[i + 1]
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / passo))
        for k in range(n):
            out.append((x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n))
    if not fechado:
        out.append(seq[-1])
    return out


def contorno_traco(pts, fechado, w):
    n = len(pts)
    esq, dir_ = [], []
    for i in range(n):
        p = pts[i]
        a = pts[(i - 1) % n] if (fechado or i > 0) else p
        b = pts[(i + 1) % n] if (fechado or i < n - 1) else p
        t1 = Vector((p[0] - a[0], p[1] - a[1]))
        t2 = Vector((b[0] - p[0], b[1] - p[1]))
        t1 = t1.normalized() if t1.length > 1e-9 else t2.normalized()
        t2 = t2.normalized() if t2.length > 1e-9 else t1
        t = (t1 + t2)
        t = t.normalized() if t.length > 1e-9 else t1
        nrm = Vector((-t.y, t.x))
        k = min(2.0, 1.0 / max(0.3, abs(nrm.dot(Vector((-t1.y, t1.x))))))
        esq.append((p[0] + nrm.x * w / 2 * k, p[1] + nrm.y * w / 2 * k))
        dir_.append((p[0] - nrm.x * w / 2 * k, p[1] - nrm.y * w / 2 * k))
    return esq, dir_


def icone_2d():
    s = ICONE_TAMANHO
    tiras, buracos = [], []
    for f in icone_formas(ICONE):
        if f[0] == "disco":
            _, cx, cy, r = f
            loop = [((cx + r * math.cos(2 * math.pi * k / 32)) * s, (cy + r * math.sin(2 * math.pi * k / 32)) * s) for k in range(32)]
            tiras.append(("disco", loop))
            buracos.append(loop)
            continue
        _, pts, fechado = f
        pts = reamostrar([(x * s, y * s) for x, y in pts], fechado, 0.08)
        esq, dir_ = contorno_traco(pts, fechado, ICONE_TRACO)
        tiras.append(("tira", esq, dir_, fechado))
        if fechado:
            buracos.append(esq)
            buracos.append(dir_)
        else:
            buracos.append(esq + list(reversed(dir_)))
    return tiras, buracos


def z_cupula(r, R, H, p):
    q = min(1.0, (r / R) ** p)
    return H * (1.0 - q) ** (1.0 / p)


def eletronica():
    limpar()
    if not NOVA_ELETRONICA:
        antigos(True)
        return "eletronica antiga"
    ref = bpy.data.objects.get(FLANGE)
    if ref is None:
        return "sem flange, eletronica nao criada"
    antigos(False)

    M = {
        "flex": material(PREFIXO + "Flex", COR_FLEX, FLEX_RUGOSIDADE, 0.0, FLEX_TRANSMISSAO, 1.57),
        "ouro": material(PREFIXO + "Ouro", "E6B85C", 0.25, 1.0),
        "trilha": material(PREFIXO + "Trilha", COR_TRILHA, 0.35, 1.0),
        "bateria": material(PREFIXO + "Bateria", COR_BATERIA, 0.45, 0.5),
        "chip": material(PREFIXO + "Epoxi", "1C1C1E", 0.55),
        "metal": material(PREFIXO + "Aco", "C9CCD1", 0.22, 1.0),
        "ceramica": material(PREFIXO + "Ceramica", "B89A6E", 0.5),
        "agulha": material(PREFIXO + "Polimero", "F4F7FA", 0.08, 0.0, 1.0, 1.5),
        "placa": material(PREFIXO + "Policarbonato", "EEF3F7", 0.05, 0.0, 1.0, 1.58),
        "pet": material(PREFIXO + "PET", "F2F2F2", 0.45),
        "gel": material(PREFIXO + "Gel", COR_GEL, 0.2, 0.0, 0.6, 1.36),
        "gel_pos": material(PREFIXO + "Gel_Pos", COR_GEL_POS, 0.2, 0.0, 0.6, 1.36),
        "gel_neg": material(PREFIXO + "Gel_Neg", COR_GEL_NEG, 0.2, 0.0, 0.6, 1.36),
        "led_centro": material(PREFIXO + "LED_Centro", LED_COR, 0.3, emis=LED_FORCA),
        "difusor": material(PREFIXO + "Difusor", LED_COR, 0.6, 0.0, 0.7, 1.5, emis=DIFUSOR_FORCA),
        "dome_poly": material(PREFIXO + "Poliester", "F7F7F7", 0.3, 0.0, 0.85, 1.6),
    }
    M["led"] = M["led_centro"]

    dg = bpy.context.evaluated_depsgraph_get()
    ref_eval = ref.evaluated_get(dg)
    me_eval = ref_eval.to_mesh()
    z0 = min(v.co.z for v in me_eval.vertices) + Z_BASE_AJUSTE
    ref_eval.to_mesh_clear()
    z_ele = z0 + GEL_ESPESSURA
    z_flex = z_ele + 0.03
    z_topo = z_flex + FLEX_ESPESSURA
    z_agulha = z_topo + AGULHA_FOLGA + AGULHA_COMPRIMENTO
    z_placa = z_agulha + 0.25
    z_dome = z_placa + PLACA_ESPESSURA
    angs = [ANEL_FASE + 360.0 * k / PONTOS for k in range(PONTOS)]
    pts = [polar(a, ANEL_RAIO) for a in angs]

    grupos = {"Gel": [], "Gel_Controle_Pos": [CONTROLE_POS], "Gel_Controle_Neg": [CONTROLE_NEG]}
    grupos["Gel"] = [i for i in range(PONTOS) if i not in (CONTROLE_POS, CONTROLE_NEG)]
    for nome, mk in (("Gel", "gel"), ("Gel_Controle_Pos", "gel_pos"), ("Gel_Controle_Neg", "gel_neg")):
        idx = [i for i in grupos[nome] if 0 <= i < PONTOS]
        if not idx:
            continue
        bm = bmesh.new()
        for i in idx:
            cilindro(bm, pts[i][0], pts[i][1], z0, GEL_RAIO, GEL_ESPESSURA)
        criar(nome, bm, M[mk], ref, True)

    bm = bmesh.new()
    for x, y in pts:
        arco(bm, x, y, z_ele, FURO_RAIO + 0.1, FURO_RAIO + 0.4, 0.03)
        arco(bm, x, y, z_ele, FURO_RAIO + 0.6, FURO_RAIO + 0.9, 0.03)
    criar("Eletrodos", bm, M["ouro"], ref)

    n = 128
    bm = bmesh.new()
    vs = [bm.verts.new((FLEX_RAIO * math.cos(2 * math.pi * i / n), FLEX_RAIO * math.sin(2 * math.pi * i / n), z_flex)) for i in range(n)]
    for i in range(n):
        bm.edges.new((vs[i], vs[(i + 1) % n]))
    for x, y in pts:
        hv = [bm.verts.new((x + FURO_RAIO * math.cos(2 * math.pi * k / 32), y + FURO_RAIO * math.sin(2 * math.pi * k / 32), z_flex)) for k in range(32)]
        for k in range(32):
            bm.edges.new((hv[k], hv[(k + 1) % 32]))
    bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=bm.edges[:], normal=Vector((0, 0, 1)))
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=-FLEX_ESPESSURA)
    criar("Flex_PCB", bm, M["flex"], ref)

    bm = bmesh.new()
    a0, a1 = math.radians(ANTENA_FIM + 7), math.radians(ANTENA_INICIO - 7) + 2 * math.pi
    arco(bm, 0, 0, z_topo, BARRAMENTO_RAIO, BARRAMENTO_RAIO + 0.25, 0.03, a0, a1, 96)
    for a in angs:
        traco(bm, polar(a, ANEL_RAIO + FURO_RAIO + 0.2), polar(a, BARRAMENTO_RAIO), z_topo, 0.25, 0.03)
    for nome, a, rr, sx, sy, sz, mk in COMPONENTES:
        if mk != "metal":
            traco(bm, polar(a, BARRAMENTO_RAIO + 0.25), polar(a, rr - sx / 2), z_topo, 0.25, 0.03)
    soc = next((c for c in COMPONENTES if c[0] == "SoC_BLE"), None)
    if soc:
        traco(bm, polar(soc[1], soc[2], soc[4] / 2), polar(ANTENA_INICIO, ANTENA_RAIO_INT), z_topo, 0.25, 0.03)
    criar("Trilhas", bm, M["trilha"], ref)

    bm = bmesh.new()
    passo = 4.0
    angs_ant = [ANTENA_INICIO + passo * i for i in range(int((ANTENA_FIM - ANTENA_INICIO) / passo) + 1)]
    for i, a in enumerate(angs_ant):
        traco(bm, polar(a, ANTENA_RAIO_INT), polar(a, ANTENA_RAIO_EXT), z_topo, 0.25, 0.03)
        if i + 1 < len(angs_ant):
            rr = ANTENA_RAIO_EXT if i % 2 == 0 else ANTENA_RAIO_INT
            traco(bm, polar(a, rr), polar(angs_ant[i + 1], rr), z_topo, 0.25, 0.03)
    criar("Antena", bm, M["trilha"], ref)

    for nome, a, rr, sx, sy, sz, mk in COMPONENTES:
        bm = bmesh.new()
        x, y = polar(a, rr)
        caixa(bm, x, y, z_topo, sx, sy, sz, math.radians(a))
        criar(nome, bm, M[mk], ref)

    bm = bmesh.new()
    for a, rr, t in PASSIVOS:
        x, y = polar(a, rr, t)
        caixa(bm, x, y, z_topo, 0.5, 1.0, 0.5, math.radians(a))
    criar("Passivos", bm, M["ceramica"], ref)

    if LEDS_CENTRO > 0:
        bm = bmesh.new()
        lx, ly, lz = LED_CENTRO_TAMANHO
        for k in range(LEDS_CENTRO):
            a = ANEL_FASE + 180.0 / PONTOS + 360.0 * k / LEDS_CENTRO
            x, y = polar(a, LED_CENTRO_RAIO)
            caixa(bm, x, y, z_topo, lx, ly, lz, math.radians(a))
        criar("LEDs_Centro", bm, M["led_centro"], ref)
        bm = bmesh.new()
        for k in range(LEDS_CENTRO):
            a = ANEL_FASE + 180.0 / PONTOS + 360.0 * k / LEDS_CENTRO
            traco(bm, polar(a, LED_CENTRO_RAIO + lx / 2), polar(a, BARRAMENTO_RAIO), z_topo, 0.2, 0.03)
        criar("Trilhas_LEDs", bm, M["trilha"], ref)

    bm = bmesh.new()
    meia = math.radians(BATERIA_ABERTURA / 2)
    ab = math.radians(BATERIA_ANGULO)
    arco(bm, 0, 0, z_topo, BATERIA_RAIO_INT, BATERIA_RAIO_EXT, BATERIA_ESPESSURA, ab - meia, ab + meia, 48)
    criar("Bateria_Fina", bm, M["bateria"], ref)

    bm = bmesh.new()
    lado = (AGULHAS_GRADE - 1) * AGULHA_PASSO + 0.8
    for a, (x, y) in zip(angs, pts):
        ar = math.radians(a)
        caixa(bm, x, y, z_agulha, lado, lado, 0.25, ar)
        for i in range(AGULHAS_GRADE):
            for j in range(AGULHAS_GRADE):
                u = (i - (AGULHAS_GRADE - 1) / 2) * AGULHA_PASSO
                v = (j - (AGULHAS_GRADE - 1) / 2) * AGULHA_PASSO
                agulha(bm, x + u * math.cos(ar) - v * math.sin(ar), y + u * math.sin(ar) + v * math.cos(ar), z_agulha, AGULHA_RAIO, AGULHA_COMPRIMENTO)
    criar("Agulhas", bm, M["agulha"], ref)

    bm = bmesh.new()
    reb = min(PLACA_REBAIXO, PLACA_ESPESSURA - 0.1) if LEDS_CENTRO > 0 else 0.0
    prof = [(0.0, reb), (PLACA_REBAIXO_RAIO, reb), (PLACA_REBAIXO_RAIO, 0.0), (PLACA_RAIO, 0.0),
            (PLACA_RAIO, PLACA_ESPESSURA), (0.0, PLACA_ESPESSURA)] if reb > 0 else \
           [(0.0, 0.0), (PLACA_RAIO, 0.0), (PLACA_RAIO, PLACA_ESPESSURA), (0.0, PLACA_ESPESSURA)]
    torno(bm, prof, 96, 0, 0, z_placa)
    criar("Placa_Anel", bm, M["placa"], ref)

    if DIFUSOR and LEDS_CENTRO > 0:
        bm = bmesh.new()
        arco(bm, 0, 0, z_dome, DIFUSOR_RAIO_INT, DIFUSOR_RAIO_EXT, 0.05, seg=96)
        criar("Placa_Difusor", bm, M["difusor"], ref, True)

    if MOLAS > 0:
        bm = bmesh.new()
        meia = math.radians(MOLA_ABERTURA / 2)
        for k in range(MOLAS):
            a = math.radians(ANEL_FASE + 180.0 / PONTOS + 360.0 * k / MOLAS)
            rampa(bm, a - meia, a + meia, MOLA_RAIO, MOLA_LARGURA, MOLA_ESPESSURA, z_placa - MOLA_ESPESSURA, z_topo + 0.1)
            x, y = math.cos(a + meia) * MOLA_RAIO, math.sin(a + meia) * MOLA_RAIO
            caixa(bm, x, y, z_topo, 1.0, MOLA_LARGURA + 0.2, 0.1, a + meia)
        criar("Placa_Molas", bm, M["placa"], ref, True)

    bm = bmesh.new()
    prof = superelipse(DOME_RAIO, DOME_ALTURA, 2.0) + list(reversed(superelipse(DOME_RAIO - DOME_ESPESSURA, DOME_ALTURA - DOME_ESPESSURA, 2.0)))
    torno(bm, prof, 64, 0, 0, z_dome)
    criar("SnapDome", bm, M["dome_poly"] if DOME_TRANSLUCIDO else M["metal"], ref, True)


    if ICONE and icone_formas(ICONE):
        a = max(0.0, min(1.0, CENTRO_ARREDONDAMENTO))
        p = 2.0 + (1.0 - a) * 8.0
        ri, hi = CENTRO_RAIO - CENTRO_PAREDE, CENTRO_ALTURA - CENTRO_PAREDE
        tiras, buracos = icone_2d()
        mi = material(PREFIXO + "Icone_Luz", LED_COR if ICONE_FORCA > 0 else ICONE_COR_APAGADO, 0.4)
        bi = bsdf(mi)
        bi.inputs["Emission Color"].default_value = lin(LED_COR)
        bi.inputs["Emission Strength"].default_value = ICONE_FORCA

        bm = bmesh.new()
        zf = lambda x, y: z_cupula(math.hypot(x, y), CENTRO_RAIO, CENTRO_ALTURA, p) + 0.012
        for t in tiras:
            if t[0] == "disco":
                c = bm.verts.new((0.0, 0.0, 0.0))
                loop = [bm.verts.new((x, y, zf(x, y))) for x, y in t[1]]
                cx = sum(x for x, y in t[1]) / len(t[1])
                cy = sum(y for x, y in t[1]) / len(t[1])
                c.co = (cx, cy, zf(cx, cy))
                for k in range(len(loop)):
                    bm.faces.new((c, loop[k], loop[(k + 1) % len(loop)]))
                continue
            _, esq, dir_, fechado = t
            E = [bm.verts.new((x, y, zf(x, y))) for x, y in esq]
            D = [bm.verts.new((x, y, zf(x, y))) for x, y in dir_]
            n = len(E)
            for k in range(n if fechado else n - 1):
                k2 = (k + 1) % n
                bm.faces.new((E[k], D[k], D[k2], E[k2]))
        for f in bm.faces:
            if f.normal.z < 0:
                f.normal_flip()
        criar("Cupula_Icone", bm, mi, ref)

        z_ini = z_dome + DOME_ALTURA
        z_mask = z_cupula(PINO_RAIO, ri, hi, p) - 0.03 - MASCARA_ESPESSURA
        if z_mask > z_ini + 0.2:
            bm = bmesh.new()
            cilindro(bm, 0, 0, z_ini, PINO_RAIO, z_mask - z_ini + (0.0 if MASCARA else MASCARA_ESPESSURA), 64)
            criar("Icone_Pino_Luz", bm, M["placa"], ref)
        if z_mask > z_ini + 0.2 and MASCARA:
            bm = bmesh.new()
            cilindro(bm, 0, 0, z_mask, PINO_RAIO, MASCARA_ESPESSURA, 64)
            mask = criar("Icone_Mascara", bm, material(PREFIXO + "Mascara", COR_MASCARA, 0.6), ref)
            bm = bmesh.new()
            for t in tiras:
                if t[0] == "disco":
                    cx = sum(x for x, y in t[1]) / len(t[1])
                    cy = sum(y for x, y in t[1]) / len(t[1])
                    cilindro(bm, cx, cy, z_mask - 0.1, math.hypot(t[1][0][0] - cx, t[1][0][1] - cy), MASCARA_ESPESSURA + 0.2, 32)
                    continue
                _, esq, dir_, fechado = t
                n = len(esq)
                for k in range(n if fechado else n - 1):
                    k2 = (k + 1) % n
                    q = [esq[k], dir_[k], dir_[k2], esq[k2]]
                    vb = [bm.verts.new((x, y, z_mask - 0.1)) for x, y in q]
                    vt = [bm.verts.new((x, y, z_mask + MASCARA_ESPESSURA + 0.1)) for x, y in q]
                    bm.faces.new(vb)
                    bm.faces.new(list(reversed(vt)))
                    for i in range(4):
                        bm.faces.new((vb[i], vb[(i + 1) % 4], vt[(i + 1) % 4], vt[i]))
            corte = criar("Icone_Corte_tmp", bm, mask.data.materials[0], ref)
            mod = mask.modifiers.new("corte", "BOOLEAN")
            mod.operation = "DIFFERENCE"
            mod.solver = "EXACT"
            mod.use_self = True
            mod.object = corte
            dg = bpy.context.evaluated_depsgraph_get()
            novo = bpy.data.meshes.new_from_object(mask.evaluated_get(dg))
            velho = mask.data
            mask.modifiers.remove(mod)
            mask.data = novo
            novo.name = velho.name
            bpy.data.meshes.remove(velho)
            cm = corte.data
            bpy.data.objects.remove(corte)
            bpy.data.meshes.remove(cm)

    if MARCACOES:
        mc = material(PREFIXO + "Marcacao", COR_MARCACAO, 0.6)
        mm = material(PREFIXO + "Marcacao_Metal", COR_MARCACAO_METAL, 0.5)
        for nome, a, rr, sx, sy, sz, mk in COMPONENTES:
            texto = MARCACOES_TEXTO.get(nome)
            if texto:
                x, y = polar(a, rr)
                marcar(nome, texto, x, y, z_topo + sz + 0.004, math.radians(a) - math.pi / 2, sy * 0.78, sx * 0.62,
                       mm if mk == "metal" else mc, ref)
        texto = MARCACOES_TEXTO.get("Bateria_Fina")
        if texto:
            rm = (BATERIA_RAIO_INT + BATERIA_RAIO_EXT) / 2
            x, y = polar(BATERIA_ANGULO, rm)
            larg = math.radians(BATERIA_ABERTURA) * BATERIA_RAIO_INT * 0.7
            marcar("Bateria_Fina", texto, x, y, z_topo + BATERIA_ESPESSURA + 0.004, math.radians(BATERIA_ANGULO) - math.pi / 2,
                   larg, (BATERIA_RAIO_EXT - BATERIA_RAIO_INT) * 0.3, mm, ref)

    liner(ref, z0)
    encaixe = encaixar(ref, z0)
    curso = (z_topo + AGULHA_FOLGA) - (z0 - 0.2)
    if encaixe:
        print("[PIELLI] %s" % encaixe)
    return "eletronica v2: %d pontos no anel R %.1f, curso necessario ~%.2f" % (PONTOS, ANEL_RAIO, curso)


def texto_bm(texto):
    cu = bpy.data.curves.new("PieliHW_tmp_txt", "FONT")
    cu.body = texto
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.size = 1.0
    ob = bpy.data.objects.new("PieliHW_tmp_txt", cu)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bpy.data.curves.remove(cu)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return bm


def marcar(nome, texto, cx, cy, z, ang, w_max, h_max, mat, ref):
    bm = texto_bm(texto)
    if not bm.verts:
        bm.free()
        return
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    bw, bh = max(xs) - min(xs), max(ys) - min(ys)
    esc = min(w_max / max(bw, EPS), h_max / max(bh, EPS))
    centro = Vector(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, 0.0))
    mat4 = Matrix.Translation((cx, cy, z)) @ Matrix.Rotation(ang, 4, "Z") @ Matrix.Diagonal((esc, esc, esc, 1.0)) @ Matrix.Translation(-centro)
    bmesh.ops.transform(bm, matrix=mat4, verts=bm.verts[:])
    criar("Marcacao_" + nome, bm, mat, ref)


def liner(ref, z0):
    for o in bpy.data.objects:
        if o.name.startswith(("Patch_Capa_Protetora", "Patch_Pelicula_Protetora")):
            o.hide_viewport = LINER
            o.hide_render = LINER
    if not LINER:
        return
    mat = material(PREFIXO + "Liner", COR_LINER, 0.35, 0.0, LINER_TRANSMISSAO, 1.5)
    n = 360
    r = contorno(n)
    z = z0 - LINER_ESPESSURA
    bm = bmesh.new()
    vs = [bm.verts.new((r[i] * math.cos(2 * math.pi * i / n), r[i] * math.sin(2 * math.pi * i / n), z)) for i in range(n)]
    bm.faces.new(vs)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=-LINER_ESPESSURA)
    criar("Liner", bm, mat, ref)
    i = int(round(LINER_ABA_ANGULO / 360.0 * n)) % n
    r0 = r[i] - 1.5
    rc = r[i] + LINER_ABA_COMPRIMENTO - LINER_ABA_LARGURA / 2
    meia_l = LINER_ABA_LARGURA / 2
    contorno_aba = [(r0, -meia_l)]
    for k in range(33):
        t = -math.pi / 2 + math.pi * k / 32
        contorno_aba.append((rc + meia_l * math.cos(t), meia_l * math.sin(t)))
    contorno_aba.append((r0, meia_l))
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((*polar(LINER_ABA_ANGULO, u, v), z)) for u, v in contorno_aba])
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=-LINER_ESPESSURA)
    aba = bpy.data.materials.get("Capa_Aba") or material(PREFIXO + "Liner_Aba_Mat", PASTEL.get("Capa_Aba", "F2A9B8"), 0.45)
    criar("Liner_Aba", bm, aba, ref)


def encaixar(ref, z0):
    dg = bpy.context.evaluated_depsgraph_get()
    arvore = BVHTree.FromObject(ref, dg)
    if arvore is None:
        return ""
    objs = [o for o in bpy.data.objects if o.name.startswith(PREFIXO) and o.type == "MESH"
            and not o.name.startswith((PREFIXO + "Cupula_Icone", PREFIXO + "SnapDome"))]
    fator = 1.0
    pior = None
    for o in objs:
        for v in o.data.vertices:
            if v.co.z <= z0 + 0.05:
                continue
            hit = arvore.ray_cast(Vector((v.co.x, v.co.y, 1000.0)), Vector((0.0, 0.0, -1.0)))
            if hit[0] is None:
                continue
            teto = hit[0].z - FOLGA_SILICONE
            if v.co.z > teto:
                f = max(0.05, (teto - z0) / (v.co.z - z0))
                if f < fator:
                    fator, pior = f, o.name
    if pior is None:
        return "encaixe ok: nada atravessa o silicone"
    if not ENCAIXAR:
        return "atencao: %s atravessa o silicone (ENCAIXAR = False, nada foi ajustado)" % pior
    for o in objs + [bpy.data.objects.get(PREFIXO + "SnapDome")]:
        if o is None:
            continue
        meio = None
        if o.name.startswith(PREFIXO + "Icone"):
            zs = [v.co.z for v in o.data.vertices]
            meio = (min(zs) + max(zs)) / 2
        for v in o.data.vertices:
            if meio is None or v.co.z < meio:
                v.co.z = z0 + (v.co.z - z0) * fator
        o.data.update()
    return "encaixe: a eletronica atravessava o silicone (%s); altura da pilha reduzida para %d%%" % (pior, round(fator * 100))


def checar():
    obj = bpy.data.objects.get(PREFIXO + "SnapDome")
    if obj is None:
        return []
    a = max(0.0, min(1.0, CENTRO_ARREDONDAMENTO))
    p = 2.0 + (1.0 - a) * 8.0
    ri, hi = CENTRO_RAIO - CENTRO_PAREDE, CENTRO_ALTURA - CENTRO_PAREDE
    for v in obj.data.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if v.co.z > 0.05 and (r / ri) ** p + (v.co.z / hi) ** p > 1.0:
            return [obj.name]
    return []


def z_explodida(nome):
    melhor = None
    for k, v in EXPLODIDA.items():
        if nome.startswith(k) and (melhor is None or len(k) > len(melhor[0])):
            melhor = (k, v)
    return melhor[1] if melhor else None


def explodir():
    root = bpy.data.objects.get(ROOT)
    if root is None:
        return "sem raiz"
    for o in root.children:
        z = z_explodida(o.name)
        if z is None:
            if "z_explodida" not in o.keys():
                o["z_explodida"] = o.location.z if abs(o.location.z) > EPS else 0.0
            z = o["z_explodida"]
        o.location.z = z * EXPLOSAO if VISTA_EXPLODIDA else 0.0
    alvo = bpy.data.objects.get(ALVO)
    if alvo:
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ Vector(c) for o in root.children if o.type == "MESH" and not o.hide_render for c in o.bound_box]
        if pts:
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


def miolo_materiais():
    obj = bpy.data.objects.get(CUPULA)
    if obj is None:
        return []
    out = []
    for s in obj.material_slots:
        m = s.material
        if m is None:
            continue
        if m.name != NOME_MIOLO:
            novo = bpy.data.materials.get(NOME_MIOLO) or m.copy()
            novo.name = NOME_MIOLO
            s.material = novo
            m = novo
        if m not in out:
            out.append(m)
    return out


def silicone(m, miolo=False):
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (1100, 0)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.location = (800, 0)
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    b.inputs["Base Color"].default_value = lin(COR_MIOLO if miolo else COR_SILICONE)
    if GRADIENTE and GRADIENTE_CORES and (GRADIENTE_MIOLO or not miolo):
        gradiente(nt, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = RUGOSIDADE
    b.inputs["Transmission Weight"].default_value = TRANSMISSAO
    b.inputs["IOR"].default_value = IOR
    b.inputs["Subsurface Weight"].default_value = SUBSURFACE
    b.inputs["Subsurface Radius"].default_value = SUBSURFACE_RAIO
    b.inputs["Subsurface Scale"].default_value = SUBSURFACE_ESCALA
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
    miolo = miolo_materiais()
    for name in SILICONE:
        m = bpy.data.materials.get(name)
        if m:
            silicone(m)
            feitos.append(name)
    for m in miolo:
        silicone(m, True)
        feitos.append(m.name)
    for name, hexc in PASTEL.items():
        m = bpy.data.materials.get(name)
        b = bsdf(m) if m else None
        if b:
            b.inputs["Base Color"].default_value = lin(hexc)
            feitos.append(name)
    if hasattr(scn, "eevee") and hasattr(scn.eevee, "use_raytracing"):
        scn.eevee.use_raytracing = True
    fl = flange()
    cp = cupula()
    hw = eletronica()
    bate = checar()
    ex = explodir()
    print("[PIELLI] materiais: %s | %s" % (", ".join(feitos), glow(scn)))
    print("[PIELLI] forma: %s, %s, vista %s" % (fl, cp, ex))
    print("[PIELLI] %s" % hw)
    if bate:
        print("[PIELLI] atencao: %s encosta na parede da cupula; aumente CENTRO_RAIO ou CENTRO_ALTURA, ou diminua CENTRO_PAREDE" % ", ".join(bate))


main()