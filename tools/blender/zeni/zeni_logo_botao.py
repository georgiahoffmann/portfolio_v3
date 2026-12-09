import bpy
import bmesh
import math
import re
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

PRODUCT = "ZENI_produto"
NAME = "ZENI_logo"

ANGULO = 0.9
CENTER_Z = 61.65
GIRAR_180 = False
MAX_W = 24.24
MAX_H = 5.49
RELEVO = 1.0
SUAVIDADE = 0.35
RESOLUCAO = 0.08
LOGO_TRIANGULOS = 9000
COR = None

BOTAO_DIAMETRO = 14.6
BOTAO_ALTURA = 0.8
BOTAO_RAIO_QUINA = 0.8
BOTAO_FOLGA = 0.01
BOTAO_TEXTURA_PASSO = 0.01
BOTAO_TEXTURA_ALTURA = 0.01
ICONE_TAMANHO = 4.0
ICONE_TRACO = 0.433
ICONE_ANGULO = 180.0
ICONE_ALTURA = 0.05
TAMPA_COR = "F1F1EE"
TAMPA_RUGOSIDADE = 0.35
TAMPA_TRANSMISSAO = 0.0
LED_COR = "FFFFFF"
LED_INTENSIDADE = 8.0
MASCARA_ESPESSURA = 0.3

SVG_W, SVG_H = 1029.0, 255.0
PATHS = [
    "M331.145 183.517C363.115 222.737 417.955 231.597 465.445 219.207C485.095 214.087 500.675 203.607 514.465 189.337C520.615 182.977 532.205 183.947 538.555 189.097C544.905 194.247 544.685 202.747 539.555 208.497C521.415 228.847 498.255 242.437 471.305 249.007C411.865 263.497 343.195 250.967 302.525 203.117C264.045 157.837 265.865 90.9965 305.235 46.3865C345.215 1.09652 413.975 -9.15348 470.975 7.51652C526.065 23.6265 564.265 73.0365 556.885 129.217C556.085 135.307 547.065 138.927 541.485 138.927H331.585C324.345 138.927 314.245 144.827 315.685 152.847C317.645 163.837 324.145 174.917 331.145 183.517ZM504.795 113.417C515.395 110.937 520.125 103.557 517.525 94.1765C500.845 33.9565 423.735 17.0165 369.465 39.7665C343.615 50.5965 323.445 71.4365 316.685 98.8365C314.805 106.487 324.865 113.397 332.185 113.397L504.795 113.417Z",
    "M224.875 251.907L47.5646 251.937C33.2946 251.937 19.1346 247.097 9.51463 236.727C-6.60537 219.357 -1.34538 191.747 18.5346 178.647L197.415 60.6965C201.585 57.9465 202.095 49.7066 201.005 46.3265C199.815 42.6665 193.815 37.5465 188.115 37.5265L17.6146 37.0265C9.82463 37.0065 4.24463 28.5665 4.23463 22.8265C4.22463 17.0865 9.84461 8.75655 17.5946 8.76655L195.395 8.88655C211.345 8.88655 227.415 17.6565 234.915 30.7065C245.295 48.7766 237.945 70.9966 220.825 82.2766L42.6746 199.727C38.6846 202.357 37.2946 210.607 38.5946 214.027C39.9646 217.617 45.4446 223.107 50.9946 223.127L226.205 223.687C233.805 223.707 238.955 232.507 239.025 237.367C239.125 244.257 234.185 251.907 224.875 251.907Z",
    "M779.915 42.8565C748.965 29.4265 714.965 29.5765 684.675 42.7465C654.385 55.9165 633.305 86.4265 631.445 120.607L630.295 237.847C630.195 247.487 619.785 252.297 610.975 251.907C603.475 251.577 593.135 246.847 593.165 237.837L593.645 117.197C595.705 68.9865 626.665 28.8765 671.805 12.9565C715.365 -2.40348 764.275 -0.83348 806.155 18.5765C846.295 37.1865 872.475 75.9765 872.565 120.117L872.795 237.977C872.805 246.907 863.645 251.057 855.995 251.777C845.695 252.747 835.455 247.277 835.375 236.297L834.515 121.697C834.265 86.9665 811.935 56.7665 779.915 42.8565Z",
    "M946.265 231.097C946.265 242.737 939.705 250.207 930.335 251.717C921.645 253.127 908.815 247.597 908.815 236.527L908.745 25.0665C908.745 14.4365 920.225 7.62655 928.895 8.52655C938.695 9.53655 946.255 17.0865 946.255 28.2965V231.097H946.265Z",
    "M1004.24 253.996C1017.59 253.996 1028.41 243.175 1028.41 229.826C1028.41 216.478 1017.59 205.656 1004.24 205.656C990.896 205.656 980.075 216.478 980.075 229.826C980.075 243.175 990.896 253.996 1004.24 253.996Z",
]


def parse(d):
    toks = re.findall(r"[MCLHVZmclhvz]|-?\d*\.?\d+(?:e-?\d+)?", d)
    subpaths, cur, i, cmd = [], None, 0, None
    pos = Vector((0, 0))
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t
            i += 1
            if cmd in "Zz":
                if cur:
                    subpaths.append(cur)
                cur = None
            continue
        nums = lambda n: [float(x) for x in toks[i:i + n]]
        if cmd == "M":
            x, y = nums(2); i += 2
            pos = Vector((x, y))
            cur = [[pos.copy(), pos.copy(), pos.copy()]]
            cmd = "L"
        elif cmd == "L":
            x, y = nums(2); i += 2
            pos = Vector((x, y))
            cur.append([pos.copy(), pos.copy(), pos.copy()])
        elif cmd == "H":
            x, = nums(1); i += 1
            pos = Vector((x, pos.y))
            cur.append([pos.copy(), pos.copy(), pos.copy()])
        elif cmd == "V":
            y, = nums(1); i += 1
            pos = Vector((pos.x, y))
            cur.append([pos.copy(), pos.copy(), pos.copy()])
        elif cmd == "C":
            x1, y1, x2, y2, x, y = nums(6); i += 6
            cur[-1][2] = Vector((x1, y1))
            pos = Vector((x, y))
            cur.append([Vector((x2, y2)), pos.copy(), pos.copy()])
        else:
            i += 1
    if cur:
        subpaths.append(cur)
    return subpaths


def logo_flat(s):
    cu = bpy.data.curves.new(NAME + "_tmp", "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.resolution_u = 24
    f = lambda v: ((v.x - SVG_W / 2) * s, (SVG_H / 2 - v.y) * s, 0.0)
    for d in PATHS:
        for sp_pts in parse(d):
            if (sp_pts[-1][1] - sp_pts[0][1]).length < 1e-3:
                sp_pts[0][0] = sp_pts[-1][0]
                sp_pts = sp_pts[:-1]
            sp = cu.splines.new("BEZIER")
            sp.bezier_points.add(len(sp_pts) - 1)
            for bp, (hl, co, hr) in zip(sp.bezier_points, sp_pts):
                bp.handle_left_type = bp.handle_right_type = "FREE"
                bp.co, bp.handle_left, bp.handle_right = f(co), f(hl), f(hr)
            sp.use_cyclic_u = True
    ob = bpy.data.objects.new(NAME + "_tmp", cu)
    bpy.context.scene.collection.objects.link(ob)
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.curves.remove(cu)
    me.calc_loop_triangles()
    tris = [[tuple(me.vertices[i].co[:2]) for i in t.vertices] for t in me.loop_triangles]
    bpy.data.meshes.remove(me)
    return tris


def logo_height(tris, xs, ys):
    import numpy as np
    X, Y = np.meshgrid(xs, ys)
    mask = np.zeros(X.shape, dtype=np.float32)
    dx = xs[1] - xs[0]
    for (ax, ay), (bx, by), (cx, cy) in tris:
        i0 = max(0, int((min(ax, bx, cx) - xs[0]) / dx) - 1)
        i1 = min(len(xs), int((max(ax, bx, cx) - xs[0]) / dx) + 2)
        j0 = max(0, int((min(ay, by, cy) - ys[0]) / dx) - 1)
        j1 = min(len(ys), int((max(ay, by, cy) - ys[0]) / dx) + 2)
        if i1 <= i0 or j1 <= j0:
            continue
        px, py = X[j0:j1, i0:i1], Y[j0:j1, i0:i1]
        d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
        d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
        d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
        neg = (d1 < 0) | (d2 < 0) | (d3 < 0)
        pos = (d1 > 0) | (d2 > 0) | (d3 > 0)
        inside = ~(neg & pos)
        mask[j0:j1, i0:i1][inside] = 1.0
    sig = max(SUAVIDADE, 1e-3) / dx
    n = int(3 * sig) + 1
    k = np.exp(-0.5 * (np.arange(-n, n + 1) / sig) ** 2)
    k /= k.sum()
    b = np.apply_along_axis(lambda r: np.convolve(r, k, mode="same"), 1, mask)
    b = np.apply_along_axis(lambda c: np.convolve(c, k, mode="same"), 0, b)
    t = np.clip(b / 0.7, 0.0, 1.0)
    return RELEVO * t * t * (3 - 2 * t)


def logo_main():
    old = bpy.data.objects.get(NAME)
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    prod = bpy.data.objects[PRODUCT]
    s = min(MAX_W / SVG_W, MAX_H / SVG_H)
    tris = logo_flat(s)
    margin = 3 * SUAVIDADE + 0.5
    hw, hh = SVG_W * s / 2 + margin, SVG_H * s / 2 + margin
    nx, ny = int(2 * hw / RESOLUCAO) + 1, int(2 * hh / RESOLUCAO) + 1
    xs = [-hw + i * RESOLUCAO for i in range(nx)]
    ys = [-hh + j * RESOLUCAO for j in range(ny)]
    import numpy as np
    H = logo_height(tris, np.array(xs), np.array(ys))
    bvh = BVHTree.FromObject(prod, bpy.context.evaluated_depsgraph_get())

    def surf(a, z):
        d = Vector((math.cos(a), math.sin(a), 0.0))
        hit = bvh.ray_cast(Vector((0.0, 0.0, z)), d, 100.0)[0]
        return d, (hit - Vector((0, 0, z))).length if hit else None

    a0 = math.radians(ANGULO)
    _, r0 = surf(a0, CENTER_Z)
    bm = bmesh.new()
    grid = []
    for j, y in enumerate(ys):
        row = []
        for i, x in enumerate(xs):
            u, w = (-x, -y) if GIRAR_180 else (x, y)
            a = a0 + u / r0
            z = CENTER_Z + w
            d, r = surf(a, z)
            if r is None:
                r = r0
            row.append(bm.verts.new(d * (r - 0.03 + float(H[j, i])) + Vector((0, 0, z))))
        grid.append(row)
    for j in range(ny - 1):
        for i in range(nx - 1):
            q = (grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i])
            if max(H[j, i], H[j, i + 1], H[j + 1, i + 1], H[j + 1, i]) <= 0.0:
                continue
            f = bm.faces.new(q)
            f.smooth = True
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bm.normal_update()
    c = sum((f.calc_center_median() for f in bm.faces), Vector())
    if bm.faces:
        c /= len(bm.faces)
        out = Vector((c.x, c.y, 0)).normalized()
        if sum(f.normal.dot(out) for f in bm.faces) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(NAME)
    bm.to_mesh(me)
    bm.free()
    if COR:
        m = bpy.data.materials.get("ZENI_mat_logo") or bpy.data.materials.new("ZENI_mat_logo")
        m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        cc = [int(COR[i:i + 2], 16) / 255 for i in (0, 2, 4)]
        b.inputs["Base Color"].default_value = (*[(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in cc], 1.0)
        me.materials.append(m)
    else:
        for m in prod.data.materials:
            if m:
                me.materials.append(m)
                break
    ob = bpy.data.objects.new(NAME, me)
    for col in prod.users_collection:
        col.objects.link(ob)
    ob.parent = prod
    ob.matrix_parent_inverse = Matrix.Identity(4)
    ob["nome"] = "Logo Zeni"
    me.calc_loop_triangles()
    n0 = len(me.loop_triangles)
    if LOGO_TRIANGULOS and n0 > LOGO_TRIANGULOS:
        mod = ob.modifiers.new("reduzir", "DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = LOGO_TRIANGULOS / n0
        mod.use_collapse_triangulate = True
        dg = bpy.context.evaluated_depsgraph_get()
        novo = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        ob.modifiers.remove(mod)
        velho = ob.data
        ob.data = novo
        bpy.data.meshes.remove(velho)
        novo.name = NAME
        for p in novo.polygons:
            p.use_smooth = True
        novo.calc_loop_triangles()
        print("[ZENI] logo reduzida de %d para %d triangulos" % (n0, len(novo.loop_triangles)))
    print("[ZENI] logo aplicada: %.2f x %.2f mm, relevo %.2f mm, suavidade %.2f mm" % (SVG_W * s, SVG_H * s, RELEVO, SUAVIDADE))



BTAG = "zeni_botao"


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c], 1.0)


def mat(name, hexc, metal=0.0, rough=0.5, emit=None, strength=0.0, transmission=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = lin(hexc)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["Transmission Weight"].default_value = transmission
    b.inputs["Emission Color"].default_value = lin(emit or "000000")
    b.inputs["Emission Strength"].default_value = strength if emit else 0.0
    return m


def smoothstep(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def icon_geom():
    ro = ICONE_TAMANHO / 2
    w = ICONE_TRACO
    rc = ro - w / 2
    gap = math.radians(35)
    y0, y1 = -0.05 * ro, ro + 0.1 * w
    return rc, w, gap, y0, y1


def texture(x, y):
    k = 2 * math.pi / BOTAO_TEXTURA_PASSO
    return BOTAO_TEXTURA_ALTURA / 2 * math.cos(k * x) * math.cos(k * y)


def obj_from_bm(name, bm, mats, parent, prod, smooth=True):
    vs = [v.co for v in bm.verts]
    lo = Vector([min(v[i] for v in vs) for i in range(3)])
    hi = Vector([max(v[i] for v in vs) for i in range(3)])
    c = (lo + hi) / 2
    bmesh.ops.translate(bm, vec=-c, verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    if smooth:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    for col in prod.users_collection:
        col.objects.link(o)
    o.parent = parent
    o.matrix_parent_inverse = Matrix.Identity(4)
    bpy.context.view_layer.update()
    o.matrix_world = prod.matrix_world @ Matrix.Translation(c)
    o[BTAG] = 1
    return o


def botao_main():
    for o in [o for o in bpy.data.objects if o.get(BTAG)]:
        bpy.data.objects.remove(o, do_unlink=True)
    prod = bpy.data.objects[PRODUCT]
    bvh = BVHTree.FromObject(prod, bpy.context.evaluated_depsgraph_get())
    hit = bvh.ray_cast(Vector((0, 0, 1000.0)), Vector((0, 0, -1.0)), 2000.0)[0]
    top = hit.z
    R = BOTAO_DIAMETRO / 2
    rc = min(BOTAO_RAIO_QUINA, BOTAO_ALTURA, R * 0.5)
    zt = top + BOTAO_ALTURA
    NA = 192
    flat = R - rc

    bm = bmesh.new()
    prof = [(R, top - 0.5), (R, zt - rc)]
    for k in range(1, 9):
        t = math.pi / 2 * k / 8
        prof.append((flat + rc * math.cos(t), zt - rc + rc * math.sin(t)))
    step = 0.2
    r = flat - step
    while r > step * 0.5:
        prof.append((r, None))
        r -= step
    rings = []
    for rr, zz in prof:
        ring = []
        for j in range(NA):
            a = 2 * math.pi * j / NA
            x, y = rr * math.cos(a), rr * math.sin(a)
            if zz is None:
                z = zt + texture(x, y) * smoothstep(0.0, 1.5, flat - rr)
            else:
                z = zz
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    ctop = bm.verts.new((0, 0, zt + texture(0, 0)))
    cbot = bm.verts.new((0, 0, top - 0.5))
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        for j in range(NA):
            bm.faces.new((a[j], a[(j + 1) % NA], b[(j + 1) % NA], b[j]))
    last = rings[-1]
    for j in range(NA):
        bm.faces.new((last[j], last[(j + 1) % NA], ctop))
    first = rings[0]
    for j in range(NA):
        bm.faces.new((first[(j + 1) % NA], first[j], cbot))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        f.smooth = True
    cap_mat = mat("ZENI_mat_tampa_leitosa", TAMPA_COR, 0.0, TAMPA_RUGOSIDADE, transmission=TAMPA_TRANSMISSAO)
    root = bpy.data.objects.new("ZENI_botao", None)
    root.empty_display_size = 6
    for col in prod.users_collection:
        col.objects.link(root)
    root.parent = prod
    root.matrix_parent_inverse = Matrix.Identity(4)
    root.location = (0, 0, top)
    root[BTAG] = 1
    root["nome"] = "Botao liga/desliga"
    bpy.context.view_layer.update()
    o = obj_from_bm("ZENI_botao_tampa", bm, [cap_mat], root, prod)
    o["nome"] = "Tampa do botao"
    o["descricao"] = "Silicone branco leitoso, deixa a luz do LED passar"

    rc_i, w, gap, y0, y1 = icon_geom()
    a0 = math.radians(ICONE_ANGULO) - math.pi / 2

    def to_world(lx, ly):
        c, s = math.cos(a0), math.sin(a0)
        return lx * c - ly * s, lx * s + ly * c

    outline = []
    n = 64
    for k in range(n + 1):
        t = gap + (2 * math.pi - 2 * gap) * k / n
        outline.append(((rc_i + w / 2) * math.sin(t), (rc_i + w / 2) * math.cos(t)))
    ex, ey = rc_i * math.sin(2 * math.pi - gap), rc_i * math.cos(2 * math.pi - gap)
    tdir = 2 * math.pi - gap
    for k in range(1, 12):
        t = tdir + math.pi * k / 12
        outline.append((ex + w / 2 * math.sin(t), ey + w / 2 * math.cos(t)))
    for k in range(n + 1):
        t = 2 * math.pi - gap - (2 * math.pi - 2 * gap) * k / n
        outline.append(((rc_i - w / 2) * math.sin(t), (rc_i - w / 2) * math.cos(t)))
    sx, sy = rc_i * math.sin(gap), rc_i * math.cos(gap)
    for k in range(1, 12):
        t = gap + math.pi + math.pi * k / 12
        outline.append((sx + w / 2 * math.sin(t), sy + w / 2 * math.cos(t)))
    stad = []
    for k in range(13):
        t = math.pi * k / 12
        stad.append((w / 2 * math.cos(t), y1 + w / 2 * math.sin(t)))
    for k in range(13):
        t = math.pi + math.pi * k / 12
        stad.append((w / 2 * math.cos(t), y0 + w / 2 * math.sin(t)))
    shapes = [[to_world(x, y) for x, y in sh] for sh in (outline, stad)]

    bm = bmesh.new()
    zi = zt + BOTAO_TEXTURA_ALTURA / 2 + ICONE_ALTURA
    for sh in shapes:
        f = bm.faces.new([bm.verts.new((x, y, zi)) for x, y in sh])
        f.normal_update()
        if f.normal.z < 0:
            f.normal_flip()
    o = obj_from_bm("ZENI_botao_icone", bm, [mat("ZENI_mat_icone_led", TAMPA_COR, 0.0, TAMPA_RUGOSIDADE, emit=LED_COR, strength=LED_INTENSIDADE)], root, prod, smooth=False)
    o["nome"] = "Icone de LED"
    o["descricao"] = "Aparece so com o LED aceso: tampa leitosa com mascara opaca vazada por dentro"

    zm1 = top - 0.5
    zm0 = zm1 - MASCARA_ESPESSURA
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=NA, radius1=R - 0.4, radius2=R - 0.4, depth=zm1 - zm0, matrix=Matrix.Translation((0, 0, (zm0 + zm1) / 2)))
    disc = bpy.data.meshes.new("zeni_tmp")
    bm.to_mesh(disc)
    bm.free()
    bm = bmesh.new()
    for sh in shapes:
        vs = [bm.verts.new((x, y, zm0 - 0.5)) for x, y in sh]
        f = bm.faces.new(vs)
        ext = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, vec=(0, 0, zm1 - zm0 + 1.0), verts=[g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    cut = bpy.data.meshes.new("zeni_tmp")
    bm.to_mesh(cut)
    bm.free()
    od = bpy.data.objects.new("zeni_tmp_disc", disc)
    oc = bpy.data.objects.new("zeni_tmp_cut", cut)
    bpy.context.scene.collection.objects.link(od)
    bpy.context.scene.collection.objects.link(oc)
    md = od.modifiers.new("cut", "BOOLEAN")
    md.operation = "DIFFERENCE"
    md.solver = "EXACT"
    md.object = oc
    me = bpy.data.meshes.new_from_object(od.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    for ob in (od, oc):
        bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.meshes.remove(disc)
    bpy.data.meshes.remove(cut)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    o = obj_from_bm("ZENI_botao_mascara", bm, [mat("ZENI_mat_mascara", "0E0E0E", 0.0, 0.8)], root, prod, smooth=False)
    o["nome"] = "Mascara do icone"
    o["descricao"] = "Camada opaca por dentro da tampa, vazada no desenho do icone"

    bm = bmesh.new()
    rin, rout = R, R + BOTAO_FOLGA
    ring_i = [bm.verts.new((rin * math.cos(2 * math.pi * j / NA), rin * math.sin(2 * math.pi * j / NA), top + 0.03)) for j in range(NA)]
    ring_o = [bm.verts.new((rout * math.cos(2 * math.pi * j / NA), rout * math.sin(2 * math.pi * j / NA), top + 0.03)) for j in range(NA)]
    for j in range(NA):
        bm.faces.new((ring_i[j], ring_o[j], ring_o[(j + 1) % NA], ring_i[(j + 1) % NA]))
    obj_from_bm("ZENI_botao_fresta", bm, [mat("ZENI_mat_fresta", "0A0A0A", 0.0, 0.9)], root, prod, smooth=False)

    print("[ZENI] botao: diametro %.1f mm, altura %.1f mm, quina %.1f mm" % (BOTAO_DIAMETRO, BOTAO_ALTURA, rc))


logo_main()
botao_main()