import bpy
import bmesh
import math
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

PRODUCT = "ZENI_produto"
COLL = "ZENI_eletronica"
TAG = "zeni_eletronica"

PORT_Z = -67.2
PAREDE_MIN_USB = 1.0
FLOOR_Z = -77.5
WALL = 2.5
PAREDE = 4.5
CHAVE_LADO = 8.5
CHAVE_ALTURA = 6.5
CHAVE_ATUADOR = 3.0
CHAVE_CURSO = 1.5
HASTE_DIAMETRO = 1.6
HASTE_OFFSET = 5.6
LED_PLACA_DIAMETRO = 5.0
CAMARA_PAREDE = 0.6
LED_PINO = "IO3"

COLORS = {
    "berco": ("E9E7E2", 0.0, 0.6),
    "bateria": ("B9BBBE", 0.5, 0.45),
    "kapton": ("D9A21A", 0.0, 0.3),
    "pcb_azul": ("1F4FA6", 0.0, 0.4),
    "pcb_preto": ("17181A", 0.0, 0.4),
    "chip": ("141414", 0.0, 0.35),
    "metal": ("CDCFD2", 1.0, 0.22),
    "ouro": ("D4A645", 1.0, 0.3),
    "estanho": ("B8BABD", 1.0, 0.3),
    "furo": ("050505", 0.0, 0.8),
    "ceramica": ("B58A5A", 0.0, 0.5),
    "tantalo": ("E08A1E", 0.0, 0.4),
    "antena": ("C8302B", 0.0, 0.4),
    "led_vermelho": ("E33A2A", 0.0, 0.3),
    "led_verde": ("3FCB5A", 0.0, 0.3),
    "led_corpo": ("EDEDE6", 0.0, 0.4),
    "botao": ("202022", 0.0, 0.5),
    "chave": ("141414", 0.0, 0.45),
    "serigrafia": ("F2F2EE", 0.0, 0.6),
    "marcacao": ("A3A3A3", 0.0, 0.5),
    "impressao": ("2B2B2D", 0.0, 0.5),
    "fio_vermelho": ("C8302B", 0.0, 0.45),
    "fio_preto": ("1A1A1A", 0.0, 0.45),
    "fio_amarelo": ("E3B21F", 0.0, 0.45),
    "fio_verde": ("2E9E4F", 0.0, 0.45),
    "fio_branco": ("E8E8E2", 0.0, 0.45),
    "fosforo": ("F2D65E", 0.0, 0.3),
    "camara": ("0E0E0E", 0.0, 0.8),
}


def srgb(c):
    c = int(c, 16) / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(key):
    hx, metal, rough = COLORS[key]
    name = "ZENI_mat_" + key
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (srgb(hx[0:2]), srgb(hx[2:4]), srgb(hx[4:6]), 1.0)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    return m


class Part:
    def __init__(self):
        self.bm = bmesh.new()
        self.keys = []
        self.texts = []

    def _idx(self, key):
        if key not in self.keys:
            self.keys.append(key)
        return self.keys.index(key)

    def _tag(self, before, key, smooth):
        i = self._idx(key)
        for f in set(self.bm.faces) - before:
            f.material_index = i
            f.smooth = smooth

    def box(self, key, cmin, cmax, bevel=0.0, rot_z=0.0):
        before = set(self.bm.faces)
        s = [cmax[i] - cmin[i] for i in range(3)]
        c = Vector([(cmax[i] + cmin[i]) / 2 for i in range(3)])
        m = Matrix.Translation(c) @ Matrix.Rotation(math.radians(rot_z), 4, "Z") @ Matrix.Diagonal((*s, 1))
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        if bevel > 0:
            edges = list({e for v in r["verts"] for e in v.link_edges})
            bmesh.ops.bevel(self.bm, geom=edges, offset=min(bevel, min(s) * 0.45), segments=2, affect="EDGES")
        self._tag(before, key, False)

    def cyl(self, key, center, r, length, axis="z", seg=24, r2=None, smooth=True):
        before = set(self.bm.faces)
        rot = {"z": Matrix.Identity(4), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "y": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
        m = Matrix.Translation(Vector(center)) @ rot
        bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=length, matrix=m)
        self._tag(before, key, smooth)

    def prism(self, key, outline, z0, z1, matrix=None, smooth=False, bevel=0.0):
        before = set(self.bm.faces)
        vs = [self.bm.verts.new((x, y, z0)) for x, y in outline]
        f = self.bm.faces.new(vs)
        ext = bmesh.ops.extrude_face_region(self.bm, geom=[f])
        nv = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]
        bmesh.ops.translate(self.bm, vec=(0, 0, z1 - z0), verts=nv)
        new = list(set(self.bm.faces) - before)
        bmesh.ops.recalc_face_normals(self.bm, faces=new)
        if bevel > 0:
            caps = [e for e in {e for fc in new for e in fc.edges} if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
            bmesh.ops.bevel(self.bm, geom=caps, offset=bevel, segments=3, affect="EDGES")
        if matrix is not None:
            vv = list({v for fc in set(self.bm.faces) - before for v in fc.verts})
            bmesh.ops.transform(self.bm, matrix=matrix, verts=vv)
        for fc in set(self.bm.faces) - before:
            fc.material_index = self._idx(key)
            fc.smooth = smooth
            if smooth and len(fc.verts) > 4:
                fc.smooth = False

    def lathe(self, key, profile, seg=64):
        before = set(self.bm.faces)
        vs = [self.bm.verts.new((r, 0.0, z)) for r, z in profile]
        edges = [self.bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
        bmesh.ops.spin(self.bm, geom=vs + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=seg, use_merge=True)
        bmesh.ops.remove_doubles(self.bm, verts=self.bm.verts, dist=1e-4)
        self._tag(before, key, True)

    def tube(self, key, pts, r=0.45):
        cu = bpy.data.curves.new("zeni_tmp", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = r
        cu.bevel_resolution = 2
        cu.use_fill_caps = True
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(len(pts) - 1)
        for p, q in zip(sp.bezier_points, pts):
            p.co = q
            p.handle_left_type = p.handle_right_type = "AUTO"
        tmp = bpy.data.objects.new("zeni_tmp", cu)
        bpy.context.scene.collection.objects.link(tmp)
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
        bpy.data.objects.remove(tmp, do_unlink=True)
        bpy.data.curves.remove(cu)
        before = set(self.bm.faces)
        self.bm.from_mesh(me)
        bpy.data.meshes.remove(me)
        self._tag(before, key, True)

    def text(self, key, body, x, y, z, size, rot=0.0, align="CENTER"):
        cu = bpy.data.curves.new("zeni_tmp", "FONT")
        cu.body = body
        cu.size = size
        cu.align_x = align
        cu.align_y = "CENTER"
        cu.resolution_u = 3
        tmp = bpy.data.objects.new("zeni_tmp", cu)
        bpy.context.scene.collection.objects.link(tmp)
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(tmp, do_unlink=True)
        bpy.data.curves.remove(cu)
        m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, "Z")
        me.transform(m)
        before = set(self.bm.faces)
        self.bm.from_mesh(me)
        bpy.data.meshes.remove(me)
        new = set(self.bm.faces) - before
        self._tag(before, key, False)
        self.texts.append((new, m))

    def transform(self, m, flip=False):
        if flip:
            for faces, tm in self.texts:
                vs = list({v for f in faces for v in f.verts})
                mir = tm @ Matrix.Diagonal((-1, 1, 1, 1)) @ tm.inverted()
                bmesh.ops.transform(self.bm, matrix=mir, verts=vs)
                bmesh.ops.reverse_faces(self.bm, faces=list(faces))
        bmesh.ops.transform(self.bm, matrix=m, verts=self.bm.verts)
        if flip:
            bmesh.ops.reverse_faces(self.bm, faces=self.bm.faces)

    def build(self, name, parent, props):
        vs = [v.co for v in self.bm.verts]
        lo = Vector([min(v[i] for v in vs) for i in range(3)])
        hi = Vector([max(v[i] for v in vs) for i in range(3)])
        c = (lo + hi) / 2
        bmesh.ops.translate(self.bm, vec=-c, verts=self.bm.verts)
        me = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for k in self.keys:
            me.materials.append(material(k))
        o = bpy.data.objects.new(name, me)
        coll().objects.link(o)
        o.parent = parent
        o.matrix_parent_inverse = Matrix.Identity(4)
        o.location = c - parent_world_offset(parent)
        o[TAG] = 1
        for k, v in props.items():
            o[k] = v
        return o


def coll():
    c = bpy.data.collections.get(COLL)
    if c is None:
        c = bpy.data.collections.new(COLL)
        bpy.context.scene.collection.children.link(c)
    return c


OFFSETS = {}


def parent_world_offset(p):
    return OFFSETS.get(p.name, Vector((0, 0, 0)))


def empty(name, parent, loc, props):
    o = bpy.data.objects.new(name, None)
    o.empty_display_type = "PLAIN_AXES"
    o.empty_display_size = 8
    coll().objects.link(o)
    o.parent = parent
    o.matrix_parent_inverse = Matrix.Identity(4)
    base = parent_world_offset(parent) if parent.name in OFFSETS else Vector((0, 0, 0))
    o.location = Vector(loc) - base
    OFFSETS[name] = Vector(loc)
    o[TAG] = 1
    for k, v in props.items():
        o[k] = v
    return o


OLD_BOTAO = ("ZENI_chave_botao", "ZENI_fios_botao", "ZENI_botao_pino", "ZENI_berco_chave", "ZENI_botao_haste", "ZENI_botao_camara", "ZENI_led_botao")


def clear():
    doomed = [o for o in bpy.data.objects if o.get(TAG) or o.name.startswith("ZENI_el_") or o.name.split(".")[0] in OLD_BOTAO]
    for o in doomed:
        bpy.data.objects.remove(o, do_unlink=True)
    for me in [m for m in bpy.data.meshes if m.users == 0]:
        bpy.data.meshes.remove(me)
    for m in [m for m in bpy.data.materials if m.users == 0 and m.name.startswith(("ZENI_el_", "ZENI_mat_"))]:
        bpy.data.materials.remove(m)


def inner_radius(z):
    me = bpy.data.objects[PRODUCT].data
    rs = [math.hypot(v.co.x, v.co.y) for v in me.vertices if abs(v.co.z - z) < 1.0 and not (v.co.y < -20 and abs(v.co.x) < 6)]
    return min(rs) - WALL


def rrect(w, h, r, seg=6):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1):
            t = math.radians(a0 + 90 * k / seg)
            pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return pts


def usb_c(p, y0, z0, length=7.35, overhang_dir=1):
    m = Matrix.Translation((0, y0, z0 + 1.63)) @ Matrix.Rotation(math.radians(-90 * overhang_dir), 4, "X")
    p.prism("metal", rrect(8.94, 3.26, 1.6), 0.0, length, matrix=m)
    m2 = Matrix.Translation((0, y0 - 0.03 * overhang_dir, z0 + 1.63)) @ Matrix.Rotation(math.radians(-90 * overhang_dir), 4, "X")
    p.prism("furo", rrect(8.2, 2.5, 1.2), 0.0, 1.2, matrix=m2)
    ya, yb = sorted((y0 - 0.06 * overhang_dir, y0 + 0.8 * overhang_dir))
    p.box("pcb_preto", (-2.8, ya, z0 + 1.45), (2.8, yb, z0 + 1.81))
    for i in range(6):
        x = -2.2 + i * 0.88
        p.box("ouro", (x - 0.15, ya - 0.01, z0 + 1.80), (x + 0.15, yb, z0 + 1.83))


def smd(p, key, x, y, z, w, l, h, ends=None, rot=0.0):
    p.box(key, (x - w / 2, y - l / 2, z), (x + w / 2, y + l / 2, z + h), rot_z=rot)
    if ends:
        e = l * 0.22
        for s in (-1, 1):
            cy = y + s * (l / 2 - e / 2)
            p.box(ends, (x - w / 2 - 0.01, cy - e / 2 - 0.01, z - 0.01), (x + w / 2 + 0.01, cy + e / 2 + 0.01, z + h + 0.01), rot_z=rot)


def ic(p, x, y, z, w, l, h, legs, pitch, leg_len=0.5, leg_w=0.3, rot=0.0):
    p.box("chip", (x - w / 2, y - l / 2, z + 0.1), (x + w / 2, y + l / 2, z + 0.1 + h), rot_z=rot)
    n = legs // 2
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for side in (-1, 1):
        for i in range(n):
            ly = (i - (n - 1) / 2) * pitch
            lx = side * (w / 2 + leg_len / 2 - 0.05)
            gx, gy = x + lx * c - ly * s, y + lx * s + ly * c
            p.box("estanho", (gx - leg_len / 2, gy - leg_w / 2, z), (gx + leg_len / 2, gy + leg_w / 2, z + 0.35), rot_z=rot)


def pad_hole(p, x, y, z, key="estanho", size=2.0, hole=0.5, round_pad=False):
    if round_pad:
        p.cyl(key, (x, y, z + 0.03), size / 2, 0.06, seg=20)
    else:
        p.box(key, (x - size / 2, y - size / 2, z), (x + size / 2, y + size / 2, z + 0.06))
    p.cyl("furo", (x, y, z + 0.05), hole, 0.1, seg=16)


TP_W, TP_L, TP_T = 17.5, 26.2, 1.2
TP_PADS = {"OUT+": (-6.2, 23.4), "B+": (-2.2, 23.4), "B-": (2.2, 23.4), "OUT-": (6.2, 23.4), "IN+": (-7.0, 3.6), "IN-": (7.0, 3.6)}


def tp4056():
    p = Part()
    w, l, t = TP_W, TP_L, TP_T
    outline = [(-w / 2, 0), (w / 2, 0), (w / 2, l - 1.8), (w / 2 - 1.4, l - 1.8), (w / 2 - 1.4, l), (-w / 2 + 1.4, l), (-w / 2 + 1.4, l - 1.8), (-w / 2, l - 1.8)]
    p.prism("pcb_azul", outline, 0.0, t)
    for name, (x, y) in TP_PADS.items():
        pad_hole(p, x, y, t, size=2.2, hole=0.55)
    usb_c(p, -1.0, t, overhang_dir=1)
    ic(p, -0.8, 12.6, t, 3.9, 4.9, 1.45, 8, 1.27, rot=90)
    ic(p, 2.6, 18.8, t, 3.0, 4.4, 1.0, 8, 0.65, leg_len=0.45, leg_w=0.22, rot=90)
    ic(p, -4.6, 18.8, t, 1.6, 2.9, 1.1, 6, 0.95, leg_len=0.4, leg_w=0.3)
    smd(p, "led_corpo", -6.4, 9.0, t, 1.25, 2.0, 0.6)
    p.box("led_vermelho", (-6.8, 8.6, t + 0.6), (-6.0, 9.4, t + 0.65))
    smd(p, "led_corpo", -6.4, 12.4, t, 1.25, 2.0, 0.6)
    p.box("led_verde", (-6.8, 12.0, t + 0.6), (-6.0, 12.8, t + 0.65))
    for x, y in ((-3.8, 8.0), (4.2, 12.2), (5.2, 15.0), (-1.0, 16.2)):
        smd(p, "chip", x, y, t, 0.8, 1.6, 0.45, ends="estanho")
    for x, y in ((3.0, 8.4), (-3.4, 15.6)):
        smd(p, "ceramica", x, y, t, 1.25, 2.0, 0.8, ends="estanho")
    z = t + 0.03
    p.text("marcacao", "TP4056", -0.8, 12.95, t + 1.58, 0.62)
    p.text("marcacao", "2047", -0.8, 12.15, t + 1.58, 0.42)
    p.text("marcacao", "8205A", 2.6, 18.8, t + 1.13, 0.48)
    p.text("marcacao", "DW01", -4.6, 18.8, t + 1.23, 0.36, rot=90)
    for name, (x, y) in TP_PADS.items():
        if y > 20:
            p.text("serigrafia", name, x, 21.25, z, 0.55)
    p.text("serigrafia", "IN+", -5.25, 3.6, z, 0.45, rot=90)
    p.text("serigrafia", "IN-", 5.25, 3.6, z, 0.45, rot=90)
    p.text("serigrafia", "CHRG", -4.95, 10.7, z, 0.38, rot=90)
    p.text("serigrafia", "STDBY", -4.95, 13.4, z, 0.38, rot=90)
    p.text("serigrafia", "TYPE-C 1A", 0.0, 7.55, z, 0.45)
    return p


ESP_W, ESP_L, ESP_T = 18.0, 22.52, 1.0
ESP_PITCH = 2.54
ESP_ROW_A = ["5V", "GND", "3V3", "IO4", "IO3", "IO2", "IO1", "IO0"]
ESP_ROW_B = ["IO5", "IO6", "IO7", "IO8", "IO9", "IO10", "IO20", "IO21"]


def esp_pad(name):
    if name in ESP_ROW_A:
        return ESP_W / 2 - 0.9, 3.0 + ESP_ROW_A.index(name) * ESP_PITCH
    return -ESP_W / 2 + 0.9, 3.0 + ESP_ROW_B.index(name) * ESP_PITCH


def esp32c3():
    p = Part()
    w, l, t = ESP_W, ESP_L, ESP_T
    p.prism("pcb_preto", rrect(w, l, 0.6), 0.0, t, matrix=Matrix.Translation((0, l / 2, 0)))
    for i in range(8):
        y = 3.0 + i * ESP_PITCH
        for sx in (-1, 1):
            p.box("ouro", (sx * w / 2 - 0.8 if sx > 0 else -w / 2, y - 0.6, t), (w / 2 if sx > 0 else -w / 2 + 0.8, y + 0.6, t + 0.04))
            p.cyl("ouro", (sx * w / 2, y, t / 2), 0.55, t + 0.04, seg=12)
            p.cyl("furo", (sx * (w / 2 + 0.05), y, t / 2), 0.4, t + 0.1, seg=12)
    usb_c(p, -1.3, t, overhang_dir=1)
    ic(p, 0.0, 13.2, t, 5.0, 5.0, 0.75, 0, 0.5, rot=45)
    for i in range(8):
        for side in range(4):
            a = math.radians(45 + 90 * side)
            off = (i - 3.5) * 0.5
            cx = 0.0 + 2.62 * math.cos(a) - off * math.sin(a)
            cy = 13.2 + 2.62 * math.sin(a) + off * math.cos(a)
            p.box("estanho", (cx - 0.15, cy - 0.1, t), (cx + 0.15, cy + 0.1, t + 0.12), rot_z=45 + 90 * side)
    p.box("metal", (-6.9, 15.8, t), (-3.7, 18.3, t + 0.8), bevel=0.15)
    for x in (-2.4, 2.4):
        p.box("metal", (x - 1.5, 7.2, t), (x + 1.5, 10.6, t + 0.7))
        p.cyl("botao", (x, 8.9, t + 0.95), 0.75, 0.5, seg=16)
    p.box("antena", (-7.6, 19.3, t), (-4.4, 21.1, t + 1.0))
    ic(p, 5.6, 15.6, t, 1.6, 2.9, 1.1, 6, 0.95, leg_len=0.4)
    smd(p, "led_corpo", 4.6, 7.6, t, 0.8, 1.6, 0.4)
    p.box("led_vermelho", (4.3, 7.3, t + 0.4), (4.9, 7.9, t + 0.44))
    for x, y in ((-5.2, 13.0), (5.8, 11.2), (-3.6, 6.8), (3.6, 19.6)):
        smd(p, "ceramica", x, y, t, 0.8, 1.6, 0.6, ends="estanho")
    zc = t + 0.88
    for dy, body, sz in ((0.75, "ESP32-C3", 0.62), (0.0, "FH4", 0.5), (-0.75, "2342", 0.42)):
        ca, sa = math.cos(math.radians(45)), math.sin(math.radians(45))
        p.text("marcacao", body, -dy * sa, 13.2 + dy * ca, zc, sz, rot=45)
    p.text("marcacao", "40.000", -5.3, 17.05, t + 0.83, 0.42)
    z = t + 0.03
    p.text("serigrafia", "BOOT", -2.4, 11.15, z, 0.42)
    p.text("serigrafia", "RST", 2.4, 11.15, z, 0.42)
    labels_a = ["5V", "G", "3.3", "4", "3", "2", "1", "0"]
    labels_b = ["5", "6", "7", "8", "9", "10", "20", "21"]
    for i in range(8):
        y = 3.0 + i * ESP_PITCH
        p.text("serigrafia", labels_a[i], w / 2 - 1.75, y, z, 0.48)
        p.text("serigrafia", labels_b[i], -w / 2 + 1.75, y, z, 0.48)
    return p


MPU_W, MPU_L, MPU_T = 16.4, 21.2, 1.6
MPU_PINS = ["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"]


def mpu_pad(name):
    return -MPU_W / 2 + 1.5, MPU_L - 1.7 - MPU_PINS.index(name) * 2.54


def mpu6050():
    p = Part()
    w, l, t = MPU_W, MPU_L, MPU_T
    p.prism("pcb_azul", rrect(w, l, 0.5), 0.0, t, matrix=Matrix.Translation((0, l / 2, 0)))
    for n in MPU_PINS:
        x, y = mpu_pad(n)
        pad_hole(p, x, y, t, key="ouro", size=1.7, hole=0.5, round_pad=True)
    for y in (2.8, l - 2.8):
        p.cyl("ouro", (w / 2 - 3.0, y, t + 0.03), 1.9, 0.06, seg=24)
        p.cyl("furo", (w / 2 - 3.0, y, t + 0.05), 1.5, 0.1, seg=24)
    ic(p, 0.6, 10.6, t, 4.0, 4.0, 0.9, 0, 0.5)
    ic(p, 1.2, l - 2.6, t, 1.6, 2.9, 1.1, 6, 0.95, leg_len=0.4, rot=90)
    p.box("tantalo", (4.0, 8.0, t), (6.8, 11.5, t + 1.9), bevel=0.2)
    p.box("chip", (4.0, 8.0, t + 1.85), (4.5, 11.5, t + 1.92))
    for x, y in ((-2.6, 14.6), (-2.6, 16.6), (3.6, 14.4), (-2.6, 6.4), (3.8, 5.6)):
        smd(p, "ceramica", x, y, t, 0.8, 1.6, 0.7, ends="estanho")
    for x, y in ((-2.6, 12.6), (3.8, 3.6)):
        smd(p, "chip", x, y, t, 0.8, 1.6, 0.45, ends="estanho")
    smd(p, "led_corpo", -1.6, 3.4, t, 0.8, 1.6, 0.45)
    p.box("led_verde", (-1.9, 3.1, t + 0.45), (-1.3, 3.7, t + 0.5))
    p.text("marcacao", "MPU-6050", 0.6, 11.05, t + 1.03, 0.5)
    p.text("marcacao", "C21G4", 0.6, 10.2, t + 1.03, 0.4)
    p.text("marcacao", "662K", 1.2, l - 2.6, t + 1.23, 0.4)
    z = t + 0.03
    for n in MPU_PINS:
        x, y = mpu_pad(n)
        p.text("serigrafia", n, x + 1.15, y, z, 0.55, align="LEFT")
    p.text("serigrafia", "GY-521", 7.45, 10.6, z, 0.6, rot=90)
    p.text("serigrafia", "Y", -0.4, 6.2, z, 0.5)
    p.text("serigrafia", "X", 1.0, 5.0, z, 0.5)
    p.box("serigrafia", (-0.43, 4.7, z - 0.02), (-0.37, 5.7, z))
    p.box("serigrafia", (-0.4, 4.67, z - 0.02), (0.6, 4.73, z))
    return p


BAT_R, BAT_T, BAT_CHORD = 20.0, 3.5, 16.5


def bateria():
    p = Part()
    xc = math.sqrt(BAT_R ** 2 - BAT_CHORD ** 2)
    outline = []
    for k in range(96):
        a = 2 * math.pi * k / 96
        x, y = BAT_R * math.cos(a), BAT_R * math.sin(a)
        if y > BAT_CHORD:
            if not outline or outline[-1] != (xc, BAT_CHORD):
                outline.append((xc, BAT_CHORD))
                outline.append((-xc, BAT_CHORD))
            continue
        outline.append((x, y))
    p.prism("bateria", outline, 0.0, BAT_T, smooth=True, bevel=0.7)
    p.box("bateria", (-9.0, BAT_CHORD - 3.0, BAT_T - 0.2), (9.0, BAT_CHORD + 0.2, BAT_T + 0.8), bevel=0.3)
    p.box("kapton", (-10.5, BAT_CHORD - 4.0, BAT_T - 0.1), (10.5, BAT_CHORD + 0.35, BAT_T + 0.95), bevel=0.2)
    p.box("kapton", (-10.5, BAT_CHORD + 0.2, 0.6), (10.5, BAT_CHORD + 0.5, BAT_T + 0.9))
    z = BAT_T + 0.03
    p.text("impressao", "R40350", 0.0, 2.0, z, 3.2)
    p.text("impressao", "3.85V  435mAh", 0.0, -2.4, z, 1.7)
    p.text("impressao", "Li-Polymer", 0.0, -5.6, z, 1.3)
    p.text("impressao", "+", -3.0, BAT_CHORD - 6.0, z, 2.0)
    p.text("impressao", "-", 3.0, BAT_CHORD - 6.0, z, 2.0)
    return p


def berco_energia(cup_top):
    p = Part()
    rin = BAT_R + 0.5
    rout = rin + 2.0
    bat_z0 = FLOOR_Z + 3.0
    p.lathe("berco", [(0.0, FLOOR_Z), (rout, FLOOR_Z), (rout, cup_top), (rin, cup_top), (rin, bat_z0), (0.0, bat_z0)])
    z0 = FLOOR_Z + 1.5
    rib_r = min(inner_radius(z0 + k * 0.5) for k in range(int((cup_top - 0.5 - z0) / 0.5) + 1)) - 0.3
    for ang in (45, 135, 225, 315):
        q = Part()
        q.box("berco", (rout - 0.5, -0.8, z0), (rib_r, 0.8, cup_top - 0.6))
        q.transform(Matrix.Rotation(math.radians(ang), 4, "Z"))
        q.bm.to_mesh(tmp := bpy.data.meshes.new("zeni_tmp"))
        q.bm.free()
        before = set(p.bm.faces)
        p.bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
        p._tag(before, "berco", False)
    return p, bat_z0


DISC_Z, DISC_T = 18.0, 1.5
SPINE_W, SPINE_T = 26.0, 1.6
GAP = 0.6


def berco_central():
    p = Part()
    for z in (-DISC_Z, DISC_Z):
        r = inner_radius(z) - 0.3
        chord = 7.0
        xc = math.sqrt(r * r - chord * chord)
        outline = []
        for k in range(96):
            a = 2 * math.pi * k / 96
            x, y = r * math.cos(a), r * math.sin(a)
            if y > chord:
                if (xc, chord) not in outline:
                    outline += [(xc, chord), (-xc, chord)]
                continue
            outline.append((x, y))
        p.prism("berco", outline, z - DISC_T / 2, z + DISC_T / 2, smooth=True)
    zs = DISC_Z - DISC_T / 2
    p.box("berco", (-SPINE_W / 2, -SPINE_T / 2, -zs), (SPINE_W / 2, SPINE_T / 2, zs))
    for sy in (-1, 1):
        for sx in (-1, 1):
            x = sx * (SPINE_W / 2 - 1.0)
            y0, y1 = sorted((sy * SPINE_T / 2, sy * (SPINE_T / 2 + GAP + 2.0)))
            p.box("berco", (x - 1.0, y0, -zs), (x + 1.0, y1, -zs + 2.0))
    return p


def place_board(p, origin, axis_len, axis_up):
    x = Vector((1, 0, 0))
    yv = Vector(axis_len)
    zv = Vector(axis_up)
    m = Matrix(((x.x, yv.x, zv.x, origin[0]), (x.y, yv.y, zv.y, origin[1]), (x.z, yv.z, zv.z, origin[2]), (0, 0, 0, 1)))
    flip = m.to_3x3().determinant() < 0
    p.transform(m, flip=flip)
    return m


def topo_produto(prod):
    bvh = BVHTree.FromObject(prod, bpy.context.evaluated_depsgraph_get())
    hit = bvh.ray_cast(Vector((0, 0, 1000.0)), Vector((0, 0, -1.0)), 2000.0)[0]
    return hit.z if hit else 80.0


def chave(top):
    ceil = top - PAREDE
    L = CHAVE_LADO
    zb1 = ceil - CHAVE_CURSO
    zb0 = zb1 - CHAVE_ALTURA
    a2 = CHAVE_ATUADOR / 2
    off = Matrix.Translation((0, HASTE_OFFSET, 0))
    sw = Part()
    sw.box("chave", (-a2, -a2, zb1), (a2, a2, ceil))
    sw.box("metal", (-L / 2, -L / 2, zb0 + 1.0), (L / 2, L / 2, zb1))
    sw.box("chave", (-L / 2 + 0.2, -L / 2 + 0.2, zb0), (L / 2 - 0.2, L / 2 - 0.2, zb0 + 1.0))
    pins = {}
    for row, yv in (("A", -2.5), ("B", 2.5)):
        for k, xv in enumerate((-2.0, 0.0, 2.0)):
            sw.box("estanho", (xv - 0.3, yv - 0.15, zb0 - 3.5), (xv + 0.3, yv + 0.15, zb0))
            pins[row + str(k)] = off @ Vector((xv, yv, zb0 - 2.8))
    sw.transform(off)
    sup = Part()
    fo, fi, ft = L / 2 + 2.5, 3.5, 1.5
    for x0, y0, x1, y1 in ((-fo, -fo, fo, -fi), (-fo, fi, fo, fo), (-fo, -fi, -fi, fi), (fi, -fi, fo, fi)):
        sup.box("berco", (x0, y0, zb0 - ft), (x1, y1, zb0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * (fo - 0.9), sy * (fo - 0.9)
            sup.box("berco", (cx - 0.9, cy - 0.9, zb0), (cx + 0.9, cy + 0.9, ceil))
    sup.transform(off)
    return sw, sup, pins


def botao_led(top):
    ceil = top - PAREDE
    mask = bpy.data.objects.get("ZENI_botao_mascara")
    if mask:
        prod = bpy.data.objects[PRODUCT]
        m = prod.matrix_world.inverted() @ mask.matrix_world
        z_cap = min((m @ Vector(c)).z for c in mask.bound_box)
    else:
        z_cap = top - 0.7
    rp = LED_PLACA_DIAMETRO / 2
    ri = rp + 0.1
    ro = ri + CAMARA_PAREDE
    zp1 = ceil + 0.8
    haste = Part()
    haste.cyl("berco", (0, HASTE_OFFSET, (ceil + z_cap) / 2), HASTE_DIAMETRO / 2, z_cap - ceil, seg=24)
    cam = Part()
    cam.lathe("camara", [(ri, ceil), (ro, ceil), (ro, z_cap), (ri, z_cap), (ri, ceil)], seg=48)
    led = Part()
    led.cyl("pcb_preto", (0, 0, ceil + 0.4), rp, 0.8, seg=32, smooth=False)
    led.box("led_corpo", (-0.625, -1.0, zp1), (0.625, 1.0, zp1 + 0.6))
    led.box("fosforo", (-0.45, -0.75, zp1 + 0.6), (0.45, 0.75, zp1 + 0.63))
    smd(led, "chip", 1.55, 0.0, zp1, 0.8, 1.6, 0.45, ends="estanho")
    pads = {}
    for name, x in (("sinal", 1.2), ("gnd", -1.2)):
        led.box("estanho", (x - 0.5, -0.5, ceil - 0.05), (x + 0.5, 0.5, ceil))
        pads[name] = Vector((x, 0.0, ceil - 0.25))
    return haste, cam, led, pads


def main():
    clear()
    prod = bpy.data.objects[PRODUCT]
    OFFSETS.clear()
    OFFSETS[PRODUCT] = Vector((0, 0, 0))
    root = empty("ZENI_eletronica", prod, (0, 0, 0), {"modulo": "Eletronica interna"})
    tp_z = PORT_Z - 1.63 - TP_T
    r_out = min(inner_radius(tp_z + k * 0.3) for k in range(5)) + WALL - PAREDE_MIN_USB
    tp_y0 = -math.sqrt(r_out * r_out - (TP_W / 2) ** 2)
    energia = empty("ZENI_energia", root, (0, 0, -72.0), {"modulo": "Energia", "descricao": "Bateria e carregamento USB-C"})
    controle = empty("ZENI_controle", root, (0, 0, 0), {"modulo": "Controle", "descricao": "Microcontrolador e sensor de movimento"})
    fios = empty("ZENI_fios", root, (0, 0, 0), {"modulo": "Fiacao"})

    cradle, bat_z0 = berco_energia(tp_z)
    cradle.build("ZENI_berco_energia", energia, {"nome": "Berco de energia", "descricao": "Suporte impresso para bateria e carregador"})

    b = bateria()
    b.transform(Matrix.Translation((0, 0, bat_z0)))
    b.build("ZENI_bateria", energia, {"nome": "Bateria LiPo R40350", "descricao": "Circular, 40 x 3,5 mm, 3,85 V, 435 mAh"})

    tp = tp4056()
    m_tp = Matrix.Translation((0, tp_y0, tp_z))
    tp.transform(m_tp)
    tp.build("ZENI_carregador_tp4056", energia, {"nome": "Carregador TP4056 USB-C", "descricao": "Carga da bateria com protecao"})

    bc = berco_central()
    bc.build("ZENI_berco_central", controle, {"nome": "Berco central", "descricao": "Suporte impresso para ESP32-C3 e MPU-6050"})

    esp_y = SPINE_T / 2 + GAP
    esp = esp32c3()
    m_esp = place_board(esp, (0, esp_y, -ESP_L / 2), (0, 0, 1), (0, 1, 0))
    esp.build("ZENI_esp32c3", controle, {"nome": "ESP32-C3 Super Mini", "descricao": "Microcontrolador com Wi-Fi e Bluetooth, 22,5 x 18 mm"})

    mpu = mpu6050()
    m_mpu = place_board(mpu, (0, -esp_y, -MPU_L / 2), (0, 0, 1), (0, -1, 0))
    mpu.build("ZENI_mpu6050", controle, {"nome": "MPU-6050 (GY-521)", "descricao": "Acelerometro e giroscopio de 6 eixos"})

    def tp_pt(name, dz=0.35):
        x, y = TP_PADS[name]
        return m_tp @ Vector((x, y, TP_T + dz))

    def esp_pt(name, dz=0.35):
        x, y = esp_pad(name)
        return m_esp @ Vector((x, y, ESP_T + dz))

    def mpu_pt(name, dz=0.35):
        x, y = mpu_pad(name)
        return m_mpu @ Vector((x, y, MPU_T + dz))

    w = Part()
    bt = Vector((0, BAT_CHORD + 0.6, bat_z0 + BAT_T + 0.4))
    for key, xb, pad in (("fio_vermelho", -3.0, "B+"), ("fio_preto", 3.0, "B-")):
        e = tp_pt(pad)
        w.tube(key, [bt + Vector((xb, 0, 0)), bt + Vector((xb, 1.8, 1.0)), Vector((e.x, e.y + 6.0, e.z + 1.6)), e], r=0.4)
    w.build("ZENI_fios_bateria", fios, {"nome": "Fios da bateria", "descricao": "Bateria para B+ e B- do carregador"})

    top = topo_produto(prod)
    sw, sup, pins = chave(top)
    sw.build("ZENI_chave_botao", controle, {"nome": "Chave de trava 8,5 x 8,5 mm", "descricao": "Liga/desliga com trava, em serie entre OUT+ do carregador e 5V do ESP32-C3"})
    sup.build("ZENI_berco_chave", controle, {"nome": "Suporte da chave", "descricao": "Suporte impresso que segura a chave sob a haste do botao"})
    haste, cam, led, lpads = botao_led(top)
    ho = haste.build("ZENI_botao_haste", controle, {"nome": "Haste do botao", "descricao": "Presa na tampa, fora do centro, aperta a chave de trava"})
    hm = bpy.data.materials.get("ZENI_mat_tampa_leitosa") or next((m for m in prod.data.materials if m), None)
    if hm:
        ho.data.materials[0] = hm
    cam.build("ZENI_botao_camara", controle, {"nome": "Camara de luz", "descricao": "Tubo opaco que leva a luz do LED ate o icone sem vazar pela carcaca"})
    led.build("ZENI_led_botao", controle, {"nome": "Placa do LED", "descricao": "LED branco SMD com resistor, ligado ao %s do ESP32-C3 (PWM)" % LED_PINO})

    w = Part()
    s, v5, gn, ng = tp_pt("OUT+"), esp_pt("5V"), tp_pt("OUT-"), esp_pt("GND")
    pa, pb = pins["A1"], pins["A2"]
    w.tube("fio_vermelho", [s, Vector((s.x, s.y + 3.0, s.z + 3.0)), Vector((-8.5, 10.5, -50.0)), Vector((-9.0, 10.5, -DISC_Z - 3.0)),
                            Vector((-9.0, 10.5, DISC_Z + 3.0)), Vector((-8.0, 10.0, pa.z - 12.0)), Vector((pa.x - 1.0, pa.y - 3.0, pa.z - 2.5)), pa])
    w.tube("fio_vermelho", [pb, Vector((pb.x + 1.0, pb.y + 3.0, pb.z - 2.5)), Vector((9.0, 10.5, pb.z - 12.0)), Vector((9.0, 10.5, DISC_Z + 3.0)),
                            Vector((9.0, 10.5, DISC_Z - 4.0)), Vector((v5.x + 1.5, v5.y + 2.5, v5.z + 1.5)), v5])
    w.tube("fio_preto", [gn, Vector((gn.x, gn.y + 3.0, gn.z + 3.0)), Vector((7.3, 10.5, -50.0)), Vector((10.4, 10.5, -DISC_Z - 3.0)),
                         Vector((10.4, 10.5, -DISC_Z + 3.0)), Vector((ng.x + 1.5, ng.y + 2.5, ng.z - 1.0)), ng])
    sig, gl = lpads["sinal"], lpads["gnd"]
    e1, e2 = esp_pt(LED_PINO), esp_pt("GND")
    w2 = Part()
    w2.tube("fio_branco", [sig, Vector((sig.x + 0.6, -2.2, sig.z - 2.0)), Vector((2.5, -3.5, 64.0)), Vector((6.0, 6.0, 52.0)), Vector((6.0, 10.5, 40.0)),
                           Vector((6.0, 10.5, 21.0)), Vector((6.0, 10.5, 12.0)), Vector((e1.x + 1.5, e1.y + 2.5, e1.z + 1.5)), e1], r=0.35)
    w2.tube("fio_preto", [gl, Vector((gl.x - 0.6, -2.2, gl.z - 2.0)), Vector((-2.5, -3.5, 64.0)), Vector((4.6, 6.0, 52.0)), Vector((4.6, 10.5, 40.0)),
                          Vector((4.6, 10.5, 21.0)), Vector((4.6, 10.5, -2.0)), Vector((e2.x + 1.0, e2.y + 3.2, e2.z + 0.8)), e2], r=0.35)
    w2.build("ZENI_fios_led", fios, {"nome": "Fios do LED", "descricao": "%s do ESP32-C3 para o LED do botao, e GND" % LED_PINO})

    w.build("ZENI_fios_alimentacao", fios, {"nome": "Alimentacao", "descricao": "OUT+ do carregador > chave de trava > 5V do ESP32-C3; OUT- > GND"})

    w = Part()
    side_x = SPINE_W / 2 + 1.8
    for key, a, b2, sx in (("fio_vermelho", "3V3", "VCC", 1), ("fio_preto", "GND", "GND", 1), ("fio_amarelo", "IO8", "SDA", -1), ("fio_verde", "IO9", "SCL", -1)):
        s = esp_pt(a)
        e = mpu_pt(b2)
        zm = (s.z + e.z) / 2
        w.tube(key, [s, Vector((s.x + sx * 2.0, s.y + 2.0, s.z)), Vector((sx * side_x, 2.0, zm)), Vector((sx * side_x, -2.0, zm)),
                     Vector((sx * side_x * 0.85, e.y - 2.5, e.z)), Vector((e.x, e.y - 1.8, e.z)), e], r=0.35)
    w.build("ZENI_fios_sensor", fios, {"nome": "Barramento I2C", "descricao": "3V3, GND, SDA (IO8) e SCL (IO9) entre ESP32-C3 e MPU-6050"})

    print("[ZENI] eletronica criada")


main()