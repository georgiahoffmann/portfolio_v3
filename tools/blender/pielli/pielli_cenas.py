import bpy
import math
from mathutils import Vector, Matrix

ROOT = "Pielli_Patch"
COLL = "Pielli_cenas"
LENTE = 50.0
ASPECTO = 16 / 9
MARGEM = 1.2
PREVIEW_CENA = None

PRESS_CURSO = 0.8
PRENSA = ("PieliHW_Agulhas", "PieliHW_Placa_Anel", "PieliHW_Placa_Difusor", "PieliHW_SnapDome", "PieliHW_Icone_Pino_Luz")
LINER = ("PieliHW_Liner",)
PONTO_FOCO = (10.0, 0.0)

ICONE_MAT = "PieliHW_Icone_Luz"
LEDS_MAT = "PieliHW_LED_Centro"
ICONE_COR_APAGADO = "E3AABB"
STATUS_CORES = {
    "apagado": None,
    "pareando": "8EC5FF",
    "aplicar": "FFF4EC",
    "medindo": "F7A8C4",
    "pronto": "B4DB51",
    "atencao": "FFB347",
}

CENAS = [
    {"nome": "heroi", "titulo": "Pielli", "azimute": -40.0, "elevacao": 22.0, "margem": 1.2,
     "explode": 0.0, "liner_dy": 0.0, "liner": True, "press": 0.0, "status": "apagado", "foco": None},
    {"nome": "explodida", "titulo": "Por dentro", "azimute": -38.0, "elevacao": 16.0, "margem": 1.15,
     "explode": 1.0, "liner_dy": 0.0, "liner": True, "press": 0.0, "status": "apagado", "foco": None},
    {"nome": "liner", "titulo": "Tire o liner e cole na pele", "azimute": -60.0, "elevacao": -28.0, "margem": 1.1,
     "explode": 1.0, "liner_dy": 4.0, "liner": True, "press": 0.0, "status": "apagado",
     "foco": {"nomes": ["PieliHW_Liner", "PieliHW_Liner_Aba", "PieliHW_Gel", "PieliHW_Gel_Controle_Pos", "PieliHW_Gel_Controle_Neg", "PieliHW_Eletrodos"]}},
    {"nome": "botao", "titulo": "Um toque para comecar", "azimute": -35.0, "elevacao": 30.0, "margem": 1.3,
     "explode": 1.0, "liner_dy": 0.0, "liner": False, "press": 1.0, "status": "pareando",
     "status_antes": "apagado", "interacao": "clique",
     "foco": {"nomes": ["Patch_Cupula_Silicone_Translucido", "PieliHW_Cupula_Icone", "PieliHW_Icone_Pino_Luz", "PieliHW_SnapDome"]}},
    {"nome": "agulhas", "titulo": "As microagulhas abrem caminho e voltam", "azimute": -60.0, "elevacao": 10.0, "margem": 1.2,
     "explode": 1.0, "liner_dy": 0.0, "liner": False, "press": 1.0, "status": "aplicar",
     "foco": {"nomes": ["PieliHW_Agulhas", "PieliHW_Placa_Anel", "PieliHW_Placa_Molas"], "regiao": 5.5}},
    {"nome": "gel", "titulo": "O gel entra pelos microcanais e a leitura comeca", "azimute": -60.0, "elevacao": -22.0, "margem": 1.25,
     "explode": 1.0, "liner_dy": 0.0, "liner": False, "press": 0.0, "status": "medindo",
     "foco": {"nomes": ["PieliHW_Gel", "PieliHW_Gel_Controle_Pos", "PieliHW_Gel_Controle_Neg", "PieliHW_Eletrodos"], "regiao": 6.0}},
    {"nome": "pronto", "titulo": "Resultado no app", "azimute": 25.0, "elevacao": 30.0, "margem": 1.25,
     "explode": 0.0, "liner_dy": 0.0, "liner": False, "press": 0.0, "status": "pronto", "foco": None},
]


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1.0)


def colecao():
    c = bpy.data.collections.get(COLL)
    if c is None:
        c = bpy.data.collections.new(COLL)
        bpy.context.scene.collection.children.link(c)
    return c


def explode_dy(o):
    return o.get("explode_dy", 0.0)


def z_cena(o, cena):
    z = explode_dy(o) * cena["explode"]
    if o.name.startswith(LINER):
        z -= cena["liner_dy"]
    if o.name.startswith(PRENSA):
        z -= PRESS_CURSO * cena["press"]
    return z


def marcar_grupos(root):
    for o in root.children:
        if o.name.startswith(LINER):
            o["grupo"] = "liner"
        elif o.name.startswith(PRENSA):
            o["grupo"] = "prensa"
            o["press_dy"] = -PRESS_CURSO
        elif "grupo" in o.keys():
            del o["grupo"]


def pontos(root, cena):
    foco = cena["foco"] or {}
    nomes = foco.get("nomes")
    regiao = foco.get("regiao")
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in root.children_recursive:
        if o.type != "MESH" or o.hide_viewport:
            continue
        if not o.name.startswith(LINER) and not o.visible_get():
            continue
        if o.name.startswith(LINER) and not cena["liner"]:
            continue
        if nomes and o.name not in nomes:
            continue
        dz = z_cena(o, cena) - o.location.z if o.parent == root else 0.0
        m = Matrix.Translation((0.0, 0.0, dz)) @ o.matrix_world
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        passo = max(1, len(me.vertices) // 4000)
        for i in range(0, len(me.vertices), passo):
            p = m @ me.vertices[i].co
            if regiao and math.hypot(p.x - PONTO_FOCO[0], p.y - PONTO_FOCO[1]) > regiao:
                continue
            pts.append(p)
        ev.to_mesh_clear()
    return pts


def enquadrar(cam, pts, cena):
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    centro = (lo + hi) / 2
    az, el = math.radians(cena["azimute"]), math.radians(cena["elevacao"])
    d = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
    f = -d
    cima = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.999 else Vector((0.0, 1.0, 0.0))
    r = f.cross(cima).normalized()
    u = r.cross(f).normalized()
    cam.data.lens = LENTE
    cam.data.sensor_fit = "HORIZONTAL"
    th = 18.0 / LENTE
    tv = th / ASPECTO
    mg = cena.get("margem", MARGEM)
    dist = 0.0
    for p in pts:
        rel = p - centro
        x, y, z = rel.dot(r), rel.dot(u), rel.dot(d)
        dist = max(dist, z + abs(x) * mg / th, z + abs(y) * mg / tv)
    rot = Matrix((r, u, d)).transposed().to_4x4()
    cam.matrix_world = Matrix.Translation(centro + d * dist) @ rot
    cam.data.clip_start = max(0.01, dist * 0.01)
    cam.data.clip_end = dist * 10 + 100
    return centro


def guardar_forca(m):
    if m is None or m.node_tree is None:
        return None
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b and "forca_padrao" not in m.keys():
        m["forca_padrao"] = b.inputs["Emission Strength"].default_value
        m["cor_padrao"] = list(b.inputs["Emission Color"].default_value)
        m["base_padrao"] = list(b.inputs["Base Color"].default_value)
    return b


def aplicar_status(status):
    hexc = STATUS_CORES.get(status) if status else None
    for nome in (ICONE_MAT, LEDS_MAT):
        m = bpy.data.materials.get(nome)
        b = guardar_forca(m)
        if b is None:
            continue
        icone = nome == ICONE_MAT
        if status is None:
            b.inputs["Emission Strength"].default_value = m["forca_padrao"]
            b.inputs["Emission Color"].default_value = m["cor_padrao"]
            b.inputs["Base Color"].default_value = m.get("base_padrao", b.inputs["Base Color"].default_value)
        elif hexc is None:
            b.inputs["Emission Strength"].default_value = 0.0
            if icone:
                b.inputs["Base Color"].default_value = lin(ICONE_COR_APAGADO)
        else:
            b.inputs["Emission Strength"].default_value = m["forca_padrao"]
            b.inputs["Emission Color"].default_value = lin(hexc)
            if icone:
                b.inputs["Base Color"].default_value = lin(hexc)


def posar(root, cena):
    for o in root.children:
        o.location.z = z_cena(o, cena) if cena else 0.0
        if o.name.startswith(LINER):
            oculto = bool(cena) and not cena["liner"]
            o.hide_render = oculto
            try:
                o.hide_set(oculto)
            except RuntimeError:
                pass


def main():
    root = bpy.data.objects.get(ROOT)
    if root is None:
        print("[PIELLI CENAS] nao achei %s" % ROOT)
        return
    if not root.get("previa") and any(abs(o.location.z) > 1e-6 for o in root.children):
        for o in root.children:
            o["explode_dy"] = o.location.z
    if not any(abs(o.get("explode_dy", 0.0)) > 1e-6 for o in root.children):
        print("[PIELLI CENAS] atencao: sem explode_dy; rode antes o script principal com VISTA_EXPLODIDA = True")
    bpy.context.view_layer.update()
    marcar_grupos(root)
    c = colecao()
    nomes_cenas = [x["nome"] for x in CENAS]
    for o in list(c.objects):
        if o.type == "CAMERA" and o.get("cena") not in nomes_cenas:
            bpy.data.objects.remove(o)
    feitas = []
    for i, cena in enumerate(CENAS):
        nome = "Pielli_cam_" + cena["nome"]
        cam = bpy.data.objects.get(nome)
        if cam is None:
            cam = bpy.data.objects.new(nome, bpy.data.cameras.new(nome))
            c.objects.link(cam)
        pts = pontos(root, cena)
        if not pts:
            print("[PIELLI CENAS] %s: nada para enquadrar" % cena["nome"])
            continue
        alvo = enquadrar(cam, pts, cena)
        cam["alvo"] = [alvo.x, alvo.z, -alvo.y]
        for k in ("corte", "corte_normal", "corte_plano", "corte_excluir"):
            if k in cam.keys():
                del cam[k]
        cam["cena"] = cena["nome"]
        cam["ordem"] = i
        cam["titulo"] = cena["titulo"]
        cam["explode"] = cena["explode"]
        cam["liner_dy"] = cena["liner_dy"]
        cam["press"] = cena["press"]
        cam["liner_visivel"] = 1 if cena["liner"] else 0
        cam["status"] = cena["status"]
        cam["status_cor"] = STATUS_CORES.get(cena["status"]) or ""
        cam["status_antes"] = cena.get("status_antes", cena["status"])
        cam["status_antes_cor"] = STATUS_CORES.get(cam["status_antes"]) or ""
        cam["interacao"] = cena.get("interacao", "")
        cam["luz"] = "estudio"
        feitas.append(cena["nome"])
    if PREVIEW_CENA:
        cena = next((x for x in CENAS if x["nome"] == PREVIEW_CENA), None)
        cam = bpy.data.objects.get("Pielli_cam_" + PREVIEW_CENA)
        if cena and cam:
            bpy.context.scene.camera = cam
            posar(root, cena)
            aplicar_status(cena["status"])
            root["previa"] = PREVIEW_CENA
            print("[PIELLI CENAS] previa: %s" % PREVIEW_CENA)
        else:
            print("[PIELLI CENAS] cena '%s' nao existe; use %s" % (PREVIEW_CENA, ", ".join(nomes_cenas)))
    else:
        posar(root, None)
        aplicar_status(None)
        root["previa"] = ""
    print("[PIELLI CENAS] cameras: %s" % ", ".join(feitas))


main()
