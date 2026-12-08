import bpy
import bmesh
from collections import defaultdict
from mathutils import Vector

OBJETO = "top_insert"
CONTEUDO = "NIDO_TopContents"
MEDIDOR = "glucose_meter"
PROFUNDIDADE_CM = 0.8
CM = 0.1
FOLGA_MEDIDOR = 0.002
MARGEM = 0.08
EPS = 0.004


def main():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    o = bpy.data.objects[OBJETO]
    me = o.data
    nome_bk = me.name.replace("_original", "") + "_original"
    bk = bpy.data.meshes.get(nome_bk)
    if bk is None:
        bk = me.copy()
        bk.name = nome_bk
        bk.use_fake_user = True

    bm = bmesh.new()
    bm.from_mesh(bk)
    bm.faces.ensure_lookup_table()
    zmin = min(v.co.z for v in bm.verts)
    zmax = max(v.co.z for v in bm.verts)

    niveis = defaultdict(float)
    for f in bm.faces:
        if f.normal.z > 0.95:
            niveis[round(f.calc_center_median().z, 3)] += f.calc_area()
    candidatos = {z: a for z, a in niveis.items() if z < zmax - EPS}
    fundo = max(candidatos, key=candidatos.get)

    bolso = [f for f in bm.faces if f.normal.z > 0.95 and zmin + EPS < f.calc_center_median().z < fundo - 0.02]
    centro = Vector((0.0, 0.0, fundo))
    if bolso:
        xs = [v.co.x for f in bolso for v in f.verts]
        ys = [v.co.y for f in bolso for v in f.verts]
        x0, x1 = min(xs) - MARGEM, max(xs) + MARGEM
        y0, y1 = min(ys) - MARGEM, max(ys) + MARGEM
        centro = Vector(((x0 + x1) / 2, (y0 + y1) / 2, fundo))

        def no_bolso(v):
            return x0 < v.co.x < x1 and y0 < v.co.y < y1

        verts = {v for v in bm.verts if no_bolso(v) and zmin + EPS < v.co.z < fundo - 1e-4}
        faces = [f for f in bm.faces if any(v in verts for v in f.verts)]
        bmesh.ops.delete(bm, geom=faces, context="FACES")
        borda = [e for e in bm.edges if len(e.link_faces) == 1 and all(no_bolso(v) for v in e.verts)]
        for f in bmesh.ops.holes_fill(bm, edges=borda, sides=0)["faces"]:
            f.normal_update()
            if f.normal.z < 0:
                f.normal_flip()
            f.smooth = False

    d_mundo = PROFUNDIDADE_CM * CM
    d_local = d_mundo / o.matrix_world.to_scale().z
    if fundo - d_local < zmin + 0.02:
        bm.free()
        print("[NIDO] PROFUNDIDADE_CM grande demais: furaria o fundo do estojo")
        return
    for v in bm.verts:
        if zmin + EPS < v.co.z < zmax - 0.05:
            v.co.z -= d_local
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    bm.to_mesh(me)
    bm.free()
    me.update()
    bpy.context.view_layer.update()

    piso = (o.matrix_world @ Vector((centro.x, centro.y, fundo - d_local))).z
    grupo = bpy.data.objects.get(CONTEUDO)
    itens = [c for c in grupo.children_recursive if c.type == "MESH"] if grupo else []
    for c in itens:
        if "_estojo_orig" in c.keys():
            c.location = list(c["_estojo_orig"])
        else:
            c["_estojo_orig"] = list(c.location)
    bpy.context.view_layer.update()
    for c in itens:
        mw = c.matrix_world.copy()
        if c.name == MEDIDOR:
            base = min((mw @ Vector(p)).z for p in c.bound_box)
            mw.translation.z += piso + FOLGA_MEDIDOR - base
        else:
            mw.translation.z -= d_mundo
        c.matrix_world = mw
    bpy.context.view_layer.update()

    topo = max((o.matrix_world @ v.co).z for v in me.vertices)
    alto = max(((c.matrix_world @ Vector(p)).z for c in itens for p in c.bound_box), default=piso)
    print("[NIDO] estojo com fundo unico, %.1f cm mais fundo. Item mais alto fica %.1f cm abaixo da borda" % (PROFUNDIDADE_CM, (topo - alto) / CM))


main()
