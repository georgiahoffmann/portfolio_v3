import bpy
import bmesh
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

PRODUCT = "ZENI_produto"
FURO_LARGURA = 10.1
SUAVIZACAO = 2.0


def main():
    prod = bpy.data.objects[PRODUCT]
    me = prod.data
    bm = bmesh.new()
    bm.from_mesh(me)
    bvh = BVHTree.FromBMesh(bm)
    floor = [v for v in bm.verts if -25.0 < v.co.y < -20.0 and abs(v.co.x) < 7.0 and -72.0 < v.co.z < -62.0]
    if not floor:
        bm.free()
        raise RuntimeError("fundo do furo USB-C nao encontrado")
    x0, x1 = min(v.co.x for v in floor), max(v.co.x for v in floor)
    z0, z1 = min(v.co.z for v in floor), max(v.co.z for v in floor)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    rr = (z1 - z0) / 2
    a = (x1 - x0) / 2 - rr
    off = FURO_LARGURA / 2 - (x1 - x0) / 2
    if abs(off) < 1e-4:
        bm.free()
        print("[ZENI] furo USB-C ja esta com %.2f mm" % FURO_LARGURA)
        return

    def field(x, z):
        px, pz = x - cx, z - cz
        qx = max(-a, min(a, px))
        dx, dz = px - qx, pz
        d = math.hypot(dx, dz)
        if d < 1e-9:
            return Vector((0.0, 0.0)), -rr
        return Vector((dx / d, dz / d)), d - rr

    moved = 0
    for v in bm.verts:
        if v.co.y > -18.0 or abs(v.co.x - cx) > a + rr + SUAVIZACAO + 1 or abs(v.co.z - cz) > rr + SUAVIZACAO + 1:
            continue
        n, dist = field(v.co.x, v.co.z)
        if dist > SUAVIZACAO:
            continue
        t = 1.0 if dist <= 0 else 1.0 - dist / SUAVIZACAO
        w = t * t * (3 - 2 * t)
        nx, nz = v.co.x + n.x * off * w, v.co.z + n.y * off * w
        if v.co.y < -25.0:
            hit = bvh.ray_cast(Vector((nx, -200.0, nz)), Vector((0, 1, 0)), 400.0)
            ny = v.co.y
            if hit[0] is not None and hit[0].y < -25.0:
                ny = hit[0].y
            v.co = Vector((nx, ny, nz))
        else:
            v.co = Vector((nx, v.co.y, nz))
        moved += 1
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.update()
    print("[ZENI] furo USB-C: %.2f x %.2f mm (antes %.2f x %.2f), %d vertices" % (FURO_LARGURA, 2 * rr + 2 * off, x1 - x0, z1 - z0, moved))


main()