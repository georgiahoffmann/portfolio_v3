import bpy
import bmesh
import math
from mathutils import Vector, Matrix

PRODUCT = "ZENI_produto"
COLL = "ZENI_cenas"
ASPECTO = 16 / 9
MARGEM = 1.2
LENTE = 50.0
PREVIEW_CENA = None

CORTE_Y = 0.0
LED_MATERIAL = "ZENI_mat_icone_led"
LUZ_PRINCIPAL = 7000000.0
LUZ_PREENCH = 900000.0
LUZ_RECORTE = 4000000.0
LUZ_FORCA = 2.5
CAMERA_HEROI = "ZENI_camera"
LUZES_DA_CENA = ["ZENI_luz_principal", "ZENI_luz_preench", "ZENI_luz_recorte", "ZENI_fundo"]

EXTERNO = ["ZENI_produto", "ZENI_logo", "ZENI_botao_tampa", "ZENI_botao_icone", "ZENI_botao_mascara", "ZENI_botao_fresta"]
MONTAGEM = ["ZENI_berco_central", "ZENI_berco_energia", "ZENI_berco_chave", "ZENI_botao_haste", "ZENI_botao_camara"]
FIOS = ["ZENI_fios_alimentacao", "ZENI_fios_bateria", "ZENI_fios_led", "ZENI_fios_sensor"]
COMPONENTES = ["ZENI_bateria", "ZENI_carregador_tp4056", "ZENI_esp32c3", "ZENI_mpu6050", "ZENI_chave_botao", "ZENI_led_botao"]

CENAS = [
    {"nome": "heroi", "titulo": "Zeni", "camera": CAMERA_HEROI, "corte": 0.0, "led": 0.0, "ocultar": []},
    {"nome": "corte", "titulo": "Por dentro", "azimute": 180.0, "elevacao": 8.0, "alvo": None, "margem": MARGEM,
     "corte": 1.0, "led": 0.0, "ocultar": []},
    {"nome": "energia", "titulo": "Bateria e carregador", "azimute": 165.0, "elevacao": 22.0, "alvo": ["ZENI_bateria", "ZENI_carregador_tp4056"], "margem": 1.35,
     "corte": 1.0, "led": 0.0, "ocultar": []},
    {"nome": "controle", "titulo": "Microcontrolador e sensor", "azimute": 195.0, "elevacao": 6.0, "alvo": ["ZENI_esp32c3"], "margem": 1.5,
     "corte": 1.0, "led": 0.0, "ocultar": []},
    {"nome": "chave", "titulo": "Chave e LED", "azimute": 165.0, "elevacao": 12.0, "alvo": ["ZENI_chave_botao", "ZENI_led_botao", "ZENI_botao_camara"], "margem": 1.6,
     "corte": 1.0, "led": 1.0, "ocultar": []},
    {"nome": "botao", "titulo": "Liga e desliga", "azimute": 35.0, "elevacao": 55.0, "alvo": ["ZENI_botao_tampa"], "margem": 3.5,
     "corte": 0.0, "led": 1.0, "ocultar": []},
    {"nome": "final", "titulo": "Zeni", "camera": CAMERA_HEROI, "corte": 0.0, "led": 0.0, "ocultar": []},
]

TAG = "zeni_cena"
PREV = "_zeni_preview"


def coll():
    c = bpy.data.collections.get(COLL)
    if c is None:
        c = bpy.data.collections.new(COLL)
        bpy.context.scene.collection.children.link(c)
    return c


def local_m(o, prod):
    return prod.matrix_world.inverted() @ o.matrix_world


def pontos(nomes, prod):
    objs = []
    if nomes is None:
        objs = [o for o in [prod] + list(prod.children_recursive) if o.type == "MESH" and not o.get(PREV)]
    else:
        objs = [bpy.data.objects[n] for n in nomes if n in bpy.data.objects]
    pts = []
    for o in objs:
        m = local_m(o, prod)
        pts += [m @ Vector(c) for c in o.bound_box]
    return pts


def enquadrar(cam, prod, pts, az, el, margem):
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    alvo = (lo + hi) / 2
    a, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    rot = (-d).to_track_quat("-Z", "Y")
    R = rot.to_matrix()
    right, up, fwd = R.col[0], R.col[1], -R.col[2]
    th = (cam.data.sensor_width / 2) / cam.data.lens
    tv = th / ASPECTO
    dist = 0.0
    for p in pts:
        q = p - alvo
        x, y, z = q.dot(right), q.dot(up), q.dot(fwd)
        dist = max(dist, abs(x) * margem / th - z, abs(y) * margem / tv - z)
    cam.parent = prod
    cam.matrix_parent_inverse = Matrix.Identity(4)
    cam.matrix_basis = Matrix.Translation(alvo - fwd * dist) @ rot.to_matrix().to_4x4()
    return alvo, d


def copiar_camera(cam, prod, nome):
    base = bpy.data.objects.get(nome)
    if base is None or base.type != "CAMERA":
        return None
    m = prod.matrix_world.inverted() @ base.matrix_world
    cam.parent = prod
    cam.matrix_parent_inverse = Matrix.Identity(4)
    cam.matrix_basis = m
    cam.data.lens = base.data.lens
    cam.data.sensor_width = base.data.sensor_width
    cam.data.sensor_fit = base.data.sensor_fit
    pos = m.translation
    fwd = -(m.to_3x3() @ Vector((0, 0, 1))).normalized()
    alvo = pos + fwd * max(0.0, (Vector((0, 0, 0)) - pos).dot(fwd))
    return alvo, -fwd


def to_three(v):
    return [round(v.x, 3), round(v.z, 3), round(-v.y, 3)]


def led_material():
    m = bpy.data.materials.get(LED_MATERIAL)
    if m is None or not m.use_nodes:
        return None
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b is None:
        return None
    if "forca_base" not in m.keys():
        m["forca_base"] = b.inputs["Emission Strength"].default_value
    return b, m


def desfazer_preview():
    for o in [o for o in bpy.data.objects if o.get(PREV)]:
        me = o.data if o.type == "MESH" else None
        bpy.data.objects.remove(o, do_unlink=True)
        if me and me.users == 0:
            bpy.data.meshes.remove(me)
    for o in bpy.data.objects:
        if "_oculto_preview" in o.keys():
            v = o["_oculto_preview"]
            o.hide_viewport = bool(v[0])
            o.hide_render = bool(v[1])
            del o["_oculto_preview"]
    r = led_material()
    if r:
        b, m = r
        b.inputs["Emission Strength"].default_value = m["forca_base"]
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.get(TAG):
            o.hide_viewport = True
            o.hide_render = True


def esconder(o):
    if "_oculto_preview" not in o.keys():
        o["_oculto_preview"] = [int(o.hide_viewport), int(o.hide_render)]
    o.hide_viewport = True
    o.hide_render = True


def cortar(nomes, prod):
    for n in nomes:
        o = bpy.data.objects.get(n)
        if o is None or o.type != "MESH":
            continue
        m = local_m(o, prod)
        mi = m.inverted()
        co = mi @ Vector((0.0, CORTE_Y, 0.0))
        no = (m.to_3x3().transposed() @ Vector((0.0, 1.0, 0.0))).normalized()
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
        me = bpy.data.meshes.new(n + "_corte")
        bm.to_mesh(me)
        bm.free()
        for mat in o.data.materials:
            me.materials.append(mat)
        c = bpy.data.objects.new(n + "_corte", me)
        for col in o.users_collection:
            col.objects.link(c)
        c.parent = o.parent
        c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
        c.matrix_basis = o.matrix_basis.copy()
        for mod in o.modifiers:
            if mod.type == "BEVEL":
                nm = c.modifiers.new(mod.name, "BEVEL")
                nm.width, nm.segments = mod.width, mod.segments
        c[PREV] = 1
        esconder(o)


def luzes(prod):
    spec = [("ZENI_cena_luz_principal", LUZ_PRINCIPAL, 260.0), ("ZENI_cena_luz_preench", LUZ_PREENCH, 450.0), ("ZENI_cena_luz_recorte", LUZ_RECORTE, 120.0)]
    out = []
    for name, energy, size in spec:
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        o = bpy.data.objects.new(name, ld)
        coll().objects.link(o)
        o.parent = prod
        o.matrix_parent_inverse = Matrix.Identity(4)
        o[TAG] = 1
        o.hide_viewport = True
        o.hide_render = True
        out.append(o)
    return out


def posicionar_luzes(luz, alvo, d, dist):
    back = Vector((-d.x, -d.y, 0.0)).normalized() if Vector((d.x, d.y)).length > 1e-6 else Vector((0, 1, 0))
    side = Vector((-back.y, back.x, 0.0))
    offs = [(-back * 0.9 + side * 0.8 + Vector((0, 0, 0.7))), (-back * 0.8 - side * 1.0 + Vector((0, 0, 0.1))), (back * 1.0 - side * 0.3 + Vector((0, 0, 0.8)))]
    k = (dist / 700.0) ** 2
    for o, off in zip(luz, offs):
        if "energia_base" not in o.keys():
            o["energia_base"] = o.data.energy
        o.data.energy = o["energia_base"] * k * LUZ_FORCA
        o.location = alvo + off * dist
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = (alvo - o.location).to_track_quat("-Z", "Y")
        o.hide_viewport = False
        o.hide_render = False


def main():
    scn = bpy.context.scene
    prod = bpy.data.objects[PRODUCT]
    desfazer_preview()
    for o in [o for o in bpy.data.objects if o.get(TAG)]:
        data = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if data is not None and data.users == 0:
            if isinstance(data, bpy.types.Camera):
                bpy.data.cameras.remove(data)
            elif isinstance(data, bpy.types.Light):
                bpy.data.lights.remove(data)
    for m in [m for m in scn.timeline_markers if m.name.startswith("cena_")]:
        scn.timeline_markers.remove(m)
    bpy.context.view_layer.update()
    cams = {}
    info = {}
    for i, c in enumerate(CENAS):
        cd = bpy.data.cameras.new("ZENI_cam_%d_%s" % (i + 1, c["nome"]))
        cd.lens = LENTE
        cd.sensor_fit = "HORIZONTAL"
        cd.clip_start = 1.0
        cd.clip_end = 100000.0
        cam = bpy.data.objects.new(cd.name, cd)
        coll().objects.link(cam)
        r = copiar_camera(cam, prod, c["camera"]) if c.get("camera") else None
        if r is None:
            r = enquadrar(cam, prod, pontos(c.get("alvo"), prod), c.get("azimute", 55.0), c.get("elevacao", 14.0), c.get("margem", MARGEM))
        alvo, d = r
        cam[TAG] = 1
        cam["cena"] = c["nome"]
        cam["titulo"] = c["titulo"]
        cam["ordem"] = i + 1
        cam["corte"] = c["corte"]
        cam["led"] = c["led"]
        cam["ocultar"] = ",".join(c["ocultar"])
        cam["alvo"] = to_three(alvo)
        for k in ("corte_normal", "corte_distancia", "corte_plano", "corte_excluir"):
            if k in cam.keys():
                del cam[k]
        if c["corte"]:
            cam["corte_plano"] = [0.0, 0.0, 1.0, CORTE_Y]
            cam["corte_excluir"] = [o.name for o in prod.children_recursive if o.type == "MESH" and o.name not in EXTERNO and not o.get(PREV)]
        cams[c["nome"]] = cam
        info[c["nome"]] = (alvo, d, (cam.matrix_basis.translation - alvo).length)
    luz = luzes(prod)
    if "camera_original" not in scn.keys():
        scn["camera_original"] = scn.camera.name if scn.camera and not scn.camera.get(TAG) else ""
        scn["cor_original"] = scn.view_settings.view_transform
    original_cam = bpy.data.objects.get(scn["camera_original"]) if scn["camera_original"] else None
    scn.camera = original_cam or cams[CENAS[0]["nome"]]
    scn.view_settings.view_transform = scn["cor_original"]
    if PREVIEW_CENA:
        c = next(c for c in CENAS if c["nome"] == PREVIEW_CENA)
        if not c.get("camera"):
            for n in LUZES_DA_CENA:
                o = bpy.data.objects.get(n)
                if o:
                    esconder(o)
            alvo, d, dist = info[c["nome"]]
            posicionar_luzes(luz, alvo, d, dist)
        if c["corte"]:
            cortar(EXTERNO, prod)
        for n in c["ocultar"]:
            o = bpy.data.objects.get(n)
            if o:
                esconder(o)
        r = led_material()
        if r:
            b, m = r
            b.inputs["Emission Strength"].default_value = m["forca_base"] if c["led"] else 0.0
        scn.camera = cams[c["nome"]]
        try:
            scn.view_settings.view_transform = "Khronos PBR Neutral"
        except TypeError:
            pass
    print("[ZENI] %d cenas: %s%s" % (len(CENAS), ", ".join(c["nome"] for c in CENAS), (" | previa: " + PREVIEW_CENA) if PREVIEW_CENA else ""))


main()