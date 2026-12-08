import bpy
import bmesh
import math
from mathutils import Vector, Matrix

ROOT = "NIDO"
COLL = "NIDO_cenas"
ASPECTO = 16 / 9
MARGEM = 1.25
LENTE = 50.0
PREVIEW_CENA = None

FUNDO = "F2F1EE"
FUNDO_FORCA = 0.9
LUZ_PRINCIPAL = 220.0
LUZ_PREENCH = 70.0
LUZ_RECORTE = 160.0

ESCURO_FUNDO = "0B0C0E"
ESCURO_FUNDO_FORCA = 0.03
CONTRALUZ = 900.0
CONTRALUZ_TAMANHO = 0.6
ALCA = "handle"
ALCA_BRILHO_COR = None
ALCA_BRILHO_FORCA = 1.2
LED_PREFIXO = "NIDO_LED"
LED_FORCA_ESCURO = 12.0

HEROI_AZIMUTE = -40.0
HEROI_ELEVACAO = -12.0

BIPARTIDA_AZIMUTE = -22.0
BIPARTIDA_ELEVACAO = -6.0
SEPARACAO = 0.3
CORTE_Y = 0.0
CORTE_EXCLUIR = ("handle", "side_button", "led_")

COMPONENTES_BASE = False
COR_PELTIER = "F2F0EA"
COR_DISSIPADOR = "C9CBCF"
COR_VENTOINHA = "26262A"
COR_BATERIA = "2F3A45"
COR_ETIQUETA = "F2F0EA"
COR_PLACA = "1F4D3A"

CENAS = [
    {"nome": "heroi", "titulo": "NIDO", "azimute": HEROI_AZIMUTE, "elevacao": HEROI_ELEVACAO, "explode": 0.0, "tampa": 0.0, "porta": 0.0, "foco": None, "luz": "estudio"},
    {"nome": "escuro", "titulo": "No escuro", "azimute": HEROI_AZIMUTE, "elevacao": HEROI_ELEVACAO, "explode": 0.0, "tampa": 0.0, "porta": 0.0, "foco": None, "luz": "escuro"},
    {"nome": "tampa", "titulo": "Tampa aberta", "azimute": -12.0, "elevacao": 52.0, "explode": 0.0, "tampa": 1.0, "porta": 0.0, "foco": ["NIDO_TopInsert", "NIDO_Lid"], "luz": "estudio"},
    {"nome": "nome", "titulo": "Nome na frente", "azimute": -18.0, "elevacao": 4.0, "explode": 0.0, "tampa": 0.0, "porta": 0.0, "regiao": ((-0.32, -0.57, 0.83), (0.32, -0.54, 0.98)), "margem": 1.7, "luz": "estudio"},
    {"nome": "traseira", "titulo": "USB-C e ventilacao", "azimute": 160.0, "elevacao": -4.0, "explode": 0.0, "tampa": 0.0, "porta": 0.0, "regiao": ((-0.85, 0.50, 0.08), (0.85, 0.56, 0.45)), "margem": 1.25, "luz": "estudio"},
    {"nome": "explodida", "titulo": "Vista explodida", "azimute": HEROI_AZIMUTE, "elevacao": HEROI_ELEVACAO, "explode": 1.0, "tampa": 0.0, "porta": 0.0, "foco": None, "luz": "estudio"},
    {"nome": "final", "titulo": "NIDO", "azimute": HEROI_AZIMUTE, "elevacao": HEROI_ELEVACAO, "explode": 0.0, "tampa": 0.0, "porta": 0.0, "foco": None, "luz": "estudio"},
]


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def coll():
    c = bpy.data.collections.get(COLL)
    if c is None:
        c = bpy.data.collections.new(COLL)
        bpy.context.scene.collection.children.link(c)
    return c


def module_of(o):
    p = o
    while p:
        if "explode_dy" in p.keys():
            return p
        p = p.parent
    return None


def hinge_of(o):
    p = o
    while p:
        if "open_axis" in p.keys():
            return p
        p = p.parent
    return None


def material(nome, cor, metal=0.0, rug=0.5):
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    if m.node_tree is None:
        m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*lin(cor), 1.0)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rug
    return m


def cubo(bm, centro, dims, rot=None):
    M = Matrix.Translation(centro) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal((dims[0], dims[1], dims[2], 1.0))
    bmesh.ops.create_cube(bm, size=1.0, matrix=M)


def caixa(bm, lo, hi):
    lo, hi = Vector(lo), Vector(hi)
    cubo(bm, (lo + hi) / 2, hi - lo)


def peca(nome, bm, mat, base, bevel=0.0):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(nome, me)
    base.users_collection[0].objects.link(o)
    o.parent = base
    o.matrix_parent_inverse = base.matrix_world.inverted()
    o["nido_interno"] = 1
    if bevel:
        md = o.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = 3
        md.limit_method = "ANGLE"
    return o


def remover(o):
    data = o.data
    bpy.data.objects.remove(o, do_unlink=True)
    if data is not None and data.users == 0:
        if isinstance(data, bpy.types.Mesh):
            bpy.data.meshes.remove(data)
        elif isinstance(data, bpy.types.Camera):
            bpy.data.cameras.remove(data)
        elif isinstance(data, bpy.types.Light):
            bpy.data.lights.remove(data)


def componentes_base():
    for o in [o for o in bpy.data.objects if o.get("nido_interno")]:
        remover(o)
    base = bpy.data.objects.get("NIDO_Base")
    if not COMPONENTES_BASE or base is None:
        return
    cx = -0.40

    bm = bmesh.new()
    caixa(bm, (cx - 0.20, -0.20, 0.420), (cx + 0.20, 0.20, 0.458))
    peca("nido_peltier", bm, material("NIDO_Peltier", COR_PELTIER, 0.0, 0.6), base, 0.004)

    bm = bmesh.new()
    caixa(bm, (cx - 0.28, -0.36, 0.390), (cx + 0.28, 0.28, 0.420))
    n = 11
    for i in range(n):
        x = cx - 0.27 + 0.54 * i / (n - 1)
        caixa(bm, (x - 0.006, -0.36, 0.200), (x + 0.006, 0.28, 0.390))
    peca("nido_dissipador", bm, material("NIDO_Dissipador", COR_DISSIPADOR, 1.0, 0.35), base)

    bm = bmesh.new()
    lado, prof = 0.36, 0.10
    c = Vector((cx, 0.35, 0.27))
    t = 0.028
    h = lado / 2
    for dx, dz, sx, sz in ((0, h - t / 2, lado, t), (0, -h + t / 2, lado, t), (h - t / 2, 0, t, lado), (-h + t / 2, 0, t, lado)):
        cubo(bm, c + Vector((dx, 0, dz)), (sx, prof, sz))
    bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=lado * 0.17, radius2=lado * 0.17, depth=prof * 0.8, matrix=Matrix.Translation(c) @ Matrix.Rotation(math.pi / 2, 4, "X"))
    for i in range(7):
        a = 2 * math.pi * i / 7
        R = Matrix.Rotation(a, 4, "Y") @ Matrix.Rotation(math.radians(28), 4, "X")
        cubo(bm, c + Matrix.Rotation(a, 3, "Y") @ Vector((lado * 0.29, 0, 0)), (lado * 0.26, prof * 0.08, lado * 0.13), R)
    peca("nido_ventoinha", bm, material("NIDO_Ventoinha", COR_VENTOINHA, 0.0, 0.5), base)

    bm = bmesh.new()
    caixa(bm, (0.15, -0.38, 0.100), (0.85, 0.38, 0.300))
    peca("nido_bateria", bm, material("NIDO_Bateria", COR_BATERIA, 0.0, 0.45), base, 0.02)

    bm = bmesh.new()
    caixa(bm, (0.30, -0.385, 0.140), (0.55, 0.385, 0.260))
    peca("nido_bateria_etiqueta", bm, material("NIDO_Etiqueta", COR_ETIQUETA, 0.0, 0.6), base)

    bm = bmesh.new()
    caixa(bm, (0.30, -0.25, 0.310), (0.75, 0.30, 0.326))
    peca("nido_placa_controle", bm, material("NIDO_Placa", COR_PLACA, 0.0, 0.5), base)


def lista_corte():
    root = bpy.data.objects[ROOT]
    todos = [root] + list(root.children_recursive)
    cont = []
    for g in todos:
        if "visible_when" in g.keys():
            cont += [o for o in g.children_recursive if o.type == "MESH"]
    mostrar, ocultar = [], []
    for o in cont:
        cy = sum((o.matrix_world @ Vector(c)).y for c in o.bound_box) / 8
        (mostrar if cy >= CORTE_Y else ocultar).append(o.name)
    excluir = [o.name for o in todos if o.type == "MESH" and o.name.startswith(CORTE_EXCLUIR)] + mostrar
    return excluir, mostrar, ocultar


def esconder(o):
    if "_oculto_preview" not in o.keys():
        o["_oculto_preview"] = [int(o.hide_viewport), int(o.hide_render)]
    o.hide_viewport = True
    o.hide_render = True


def desfazer_corte():
    for o in [o for o in bpy.data.objects if o.get("nido_corte")]:
        remover(o)
    for o in bpy.data.objects:
        if "_oculto_preview" in o.keys():
            v = list(o["_oculto_preview"])
            o.hide_viewport = bool(v[0])
            o.hide_render = bool(v[1])
            del o["_oculto_preview"]


def aplicar_corte(listas):
    excluir, mostrar, ocultar = listas
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    root = bpy.data.objects[ROOT]
    for o in [root] + list(root.children_recursive):
        if o.type != "MESH" or o.hide_viewport:
            continue
        if o.name in ocultar:
            esconder(o)
            continue
        if o.name in excluir:
            continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        bm = bmesh.new()
        bm.from_mesh(me)
        bm.transform(o.matrix_world)
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=(0.0, CORTE_Y, 0.0), plane_no=(0.0, 1.0, 0.0), clear_inner=True)
        vazio = len(bm.faces) == 0
        bm.to_mesh(me)
        bm.free()
        esconder(o)
        if vazio:
            bpy.data.meshes.remove(me)
            continue
        c = bpy.data.objects.new(o.name + "_corte", me)
        coll().objects.link(c)
        c["nido_corte"] = 1


def pontos(cena, objs):
    pts = []
    for o in objs:
        if o.type != "MESH":
            continue
        m = o.matrix_world.copy()
        h = hinge_of(o)
        if h is not None:
            amt = cena["tampa"] if h.name == "NIDO_LidHinge" else cena["porta"]
            if amt > 0:
                ang = h["open_angle"] * amt
                axis = {"x": "X", "y": "Z", "z": "Y"}[h["open_axis"]]
                sign = -1.0 if h["open_axis"] == "z" else 1.0
                piv = h.matrix_world.translation
                m = Matrix.Translation(piv) @ Matrix.Rotation(ang * sign, 4, axis) @ Matrix.Translation(-piv) @ m
        mod = module_of(o)
        if mod is not None:
            dz = mod["explode_dy"] * cena["explode"]
            if mod.name != "NIDO_Base":
                dz += cena.get("separa", 0.0)
            m = Matrix.Translation((0, 0, dz)) @ m
        pts += [m @ Vector(c) for c in o.bound_box]
    return pts


def enquadrar(cam, pts, az, el, margem=None):
    margem = margem or MARGEM
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    alvo = (lo + hi) / 2
    a, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    rot = (-d).to_track_quat("-Z", "Y")
    cam.rotation_mode = "QUATERNION"
    cam.rotation_quaternion = rot
    R = rot.to_matrix()
    right, up, fwd = R.col[0], R.col[1], -R.col[2]
    sw = cam.data.sensor_width
    th = (sw / 2) / cam.data.lens
    tv = th / ASPECTO
    dist = 0.0
    for p in pts:
        q = p - alvo
        x, y, z = q.dot(right), q.dot(up), q.dot(fwd)
        dist = max(dist, abs(x) * margem / th - z, abs(y) * margem / tv - z)
    cam.location = alvo - fwd * dist
    return alvo


def to_three(v):
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def nova_luz(name, energy, loc, alvo, size, color, tipo, spread=None):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    if spread:
        ld.spread = math.radians(spread)
    o = bpy.data.objects.new(name, ld)
    coll().objects.link(o)
    o.location = loc
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (alvo - o.location).to_track_quat("-Z", "Y")
    o["nido_cena"] = 1
    o["luz"] = tipo
    return o


def luzes(alvo, raio, cam_dir):
    k = raio / 1.6
    for name, energy, off, size in (
        ("NIDO_luz_principal", LUZ_PRINCIPAL, (-2.2, -2.6, 3.4), 2.4),
        ("NIDO_luz_preench", LUZ_PREENCH, (2.8, -1.6, 1.6), 3.0),
        ("NIDO_luz_recorte", LUZ_RECORTE, (0.6, 3.0, 3.0), 1.6),
    ):
        cor = (0.95, 0.97, 1.0) if name == "NIDO_luz_recorte" else (1.0, 0.98, 0.95)
        nova_luz(name, energy * k * k, alvo + Vector(off) * k, alvo, size * k, cor, "estudio")
    back = Vector((-cam_dir.x, -cam_dir.y, 0.0)).normalized()
    side = Vector((-back.y, back.x, 0.0))
    for name, sgn in (("NIDO_luz_contra_esq", -1), ("NIDO_luz_contra_dir", 1)):
        loc = alvo + (back * 2.4 + side * sgn * 1.3 + Vector((0, 0, 0.6))) * k
        nova_luz(name, CONTRALUZ * k * k, loc, alvo, CONTRALUZ_TAMANHO * k, (0.85, 0.92, 1.0), "escuro", spread=70)


def material_alca():
    h = bpy.data.objects.get(ALCA)
    if h is None or not h.material_slots:
        return None
    m = h.material_slots[0].material
    if m and not m.get("alca_brilho"):
        m2 = m.copy()
        m2.name = "NIDO_alca_brilho"
        h.material_slots[0].material = m2
        m = m2
    m["alca_brilho"] = 1
    m["brilho_forca"] = ALCA_BRILHO_FORCA
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    if ALCA_BRILHO_COR:
        b.inputs["Emission Color"].default_value = (*lin(ALCA_BRILHO_COR), 1.0)
    else:
        b.inputs["Emission Color"].default_value = tuple(b.inputs["Base Color"].default_value)
    return m


def leds(escuro):
    for m in bpy.data.materials:
        if not m.name.startswith(LED_PREFIXO) or not m.use_nodes:
            continue
        b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if b is None:
            continue
        if "forca_base" not in m.keys():
            m["forca_base"] = b.inputs["Emission Strength"].default_value
        if m["forca_base"] <= 0:
            continue
        m["forca_escuro"] = LED_FORCA_ESCURO
        b.inputs["Emission Strength"].default_value = LED_FORCA_ESCURO if escuro else m["forca_base"]


def aplicar_luz(tipo):
    w = bpy.context.scene.world or bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    escuro = tipo == "escuro"
    bg.inputs["Color"].default_value = (*lin(ESCURO_FUNDO if escuro else FUNDO), 1.0)
    bg.inputs["Strength"].default_value = ESCURO_FUNDO_FORCA if escuro else FUNDO_FORCA
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.get("nido_cena"):
            off = o.get("luz") != tipo
            o.hide_viewport = off
            o.hide_render = off
    m = material_alca()
    if m:
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Emission Strength"].default_value = ALCA_BRILHO_FORCA if escuro else 0.0
    leds(escuro)


def pose(cena):
    root = bpy.data.objects[ROOT]
    for o in [root] + list(root.children_recursive):
        if "explode_dy" not in o.keys() and "open_axis" not in o.keys():
            continue
        if "_pose_orig" in o.keys():
            v = list(o["_pose_orig"])
            o.location = v[0:3]
            o.rotation_euler = v[3:6]
            del o["_pose_orig"]
        if cena is None:
            continue
        o["_pose_orig"] = list(o.location) + list(o.rotation_euler)
        if "explode_dy" in o.keys():
            o.location.z += o["explode_dy"] * cena["explode"]
            if o.name != "NIDO_Base":
                o.location.z += cena.get("separa", 0.0)
        else:
            amt = cena["tampa"] if o.name == "NIDO_LidHinge" else cena["porta"]
            ang = o["open_angle"] * amt
            if o["open_axis"] == "x":
                o.rotation_euler.x += ang
            elif o["open_axis"] == "y":
                o.rotation_euler.z += ang
            else:
                o.rotation_euler.y -= ang


def main():
    scn = bpy.context.scene
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    desfazer_corte()
    pose(None)
    bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.get("nido_cena")]:
        remover(o)
    for m in [m for m in scn.timeline_markers if m.name.startswith("cena_")]:
        scn.timeline_markers.remove(m)
    componentes_base()
    bpy.context.view_layer.update()
    listas = lista_corte()
    root = bpy.data.objects[ROOT]
    objs = [root] + list(root.children_recursive)
    first = None
    alvo0 = None
    cam_escuro = alvo_escuro = None
    for i, c in enumerate(CENAS):
        cd = bpy.data.cameras.new("NIDO_cam_%d_%s" % (i + 1, c["nome"]))
        cd.lens = LENTE
        cd.sensor_fit = "HORIZONTAL"
        cam = bpy.data.objects.new(cd.name, cd)
        coll().objects.link(cam)
        if c.get("regiao"):
            lo, hi = c["regiao"]
            pts = [Vector((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
        else:
            sel = objs
            if c.get("foco"):
                fo = [bpy.data.objects[n] for n in c["foco"] if n in bpy.data.objects]
                sel = []
                for f in fo:
                    sel += [f] + list(f.children_recursive)
            pts = pontos(c, sel)
        alvo = enquadrar(cam, pts, c["azimute"], c["elevacao"], c.get("margem"))
        cam["nido_cena"] = 1
        cam["cena"] = c["nome"]
        cam["titulo"] = c["titulo"]
        cam["ordem"] = i + 1
        cam["explode"] = c["explode"]
        cam["tampa"] = c["tampa"]
        cam["porta"] = c["porta"]
        cam["separa"] = c.get("separa", 0.0)
        cam["corte"] = c.get("corte", 0)
        if c.get("corte"):
            cam["corte_plano"] = [0.0, 0.0, -1.0, -CORTE_Y]
            cam["corte_excluir"] = listas[0]
            cam["mostrar"] = listas[1]
            cam["ocultar"] = listas[2]
        cam["luz"] = c["luz"]
        cam["alvo"] = to_three(alvo)
        mk = scn.timeline_markers.new("cena_%d_%s" % (i + 1, c["nome"]), frame=1 + i * 20)
        mk.camera = cam
        if first is None:
            first, alvo0 = cam, alvo
        if c["luz"] == "escuro" and cam_escuro is None:
            cam_escuro, alvo_escuro = cam, alvo
    pts = pontos(CENAS[0], objs)
    raio = max((p - alvo0).length for p in pts)
    ref_cam, ref_alvo = (cam_escuro, alvo_escuro) if cam_escuro else (first, alvo0)
    luzes(ref_alvo, raio, (ref_cam.location - ref_alvo).normalized())
    material_alca()
    scn.camera = first
    vs = scn.view_settings
    try:
        vs.view_transform = "Khronos PBR Neutral"
    except TypeError:
        pass
    c = next(c for c in CENAS if c["nome"] == (PREVIEW_CENA or CENAS[0]["nome"]))
    aplicar_luz(c["luz"])
    if PREVIEW_CENA:
        pose(c)
        if c.get("corte"):
            aplicar_corte(listas)
        scn.camera = next(o for o in bpy.data.objects if o.get("cena") == PREVIEW_CENA)
        scn.frame_set(1 + CENAS.index(c) * 20)
    scn.render.resolution_x, scn.render.resolution_y = 1920, round(1920 / ASPECTO)
    scn.render.film_transparent = False
    print("[NIDO] %d cenas criadas: %s" % (len(CENAS), ", ".join(c["nome"] for c in CENAS)))


main()
