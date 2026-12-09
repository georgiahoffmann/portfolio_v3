import bpy
import os
import numpy as np

ROOT = "Pielli_Patch"
FLANGE = "Patch_Flange_Silicone_Leitoso"
ARQUIVO_GLB = "pielli.glb"
TEXTURA = "pielli_gradiente.png"
TEXTURA_TAMANHO = 2048
UV_NOME = "Gradiente_UV"
COLL_CENAS = "Pielli_cenas"
LIMITE_TRIANGULOS = {
    "Patch_Flange_Silicone_Leitoso": 60000,
    "Patch_Cupula_Silicone_Translucido": 6000,
    "PieliHW_SnapDome": 2500,
    "PieliHW_Eletrodos": 3000,
}

FAZER_BAKE = True
EXPORTAR = True
TRANSPARENCIA_SITE = "alpha"
ALPHA_FORCA = 0.55


def pasta():
    p = bpy.path.abspath("//")
    if not p:
        raise RuntimeError("salve o .blend antes de rodar: a textura e o .glb vao para a pasta dele")
    return p


def bsdf(m):
    if m is None or m.node_tree is None:
        return None
    return next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)


def uv_planar(obj):
    me = obj.data
    uv = me.uv_layers.get(UV_NOME) or me.uv_layers.new(name=UV_NOME)
    xs = [v.co.x for v in me.vertices]
    ys = [v.co.y for v in me.vertices]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    lado = max(max(xs) - min(xs), max(ys) - min(ys)) * 1.02
    for loop in me.loops:
        co = me.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = ((co.x - cx) / lado + 0.5, (co.y - cy) / lado + 0.5)
    me.uv_layers.active = uv
    uv.active_render = True
    return uv


def material_gradiente(obj):
    for s in obj.material_slots:
        b = bsdf(s.material)
        if b and b.inputs["Base Color"].is_linked:
            return s.material
    return None


def bake(obj, mat):
    scn = bpy.context.scene
    nt = mat.node_tree
    b = bsdf(mat)
    fonte = b.inputs["Base Color"].links[0].from_socket
    img = bpy.data.images.get(TEXTURA)
    if img is None or tuple(img.size) != (TEXTURA_TAMANHO, TEXTURA_TAMANHO):
        if img:
            bpy.data.images.remove(img)
        img = bpy.data.images.new(TEXTURA, TEXTURA_TAMANHO, TEXTURA_TAMANHO, alpha=False)
    no_img = nt.nodes.new("ShaderNodeTexImage")
    no_img.image = img
    for n in nt.nodes:
        n.select = False
    no_img.select = True
    nt.nodes.active = no_img
    emis_antes = (tuple(b.inputs["Emission Color"].default_value), b.inputs["Emission Strength"].default_value)
    link = nt.links.new(fonte, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 1.0

    motor = scn.render.engine
    amostras = scn.cycles.samples if hasattr(scn, "cycles") else None
    sel = [o for o in bpy.context.view_layer.objects if o.select_get()]
    ativo = bpy.context.view_layer.objects.active
    try:
        scn.render.engine = "CYCLES"
        scn.cycles.samples = 4
        for o in sel:
            o.select_set(False)
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.bake(type="EMIT", margin=16, use_clear=True)
    finally:
        nt.links.remove(link)
        b.inputs["Emission Color"].default_value = emis_antes[0]
        b.inputs["Emission Strength"].default_value = emis_antes[1]
        nt.nodes.remove(no_img)
        scn.render.engine = motor
        if amostras is not None:
            scn.cycles.samples = amostras
        obj.select_set(False)
        for o in sel:
            o.select_set(True)
        bpy.context.view_layer.objects.active = ativo

    img.filepath_raw = os.path.join(pasta(), TEXTURA)
    img.file_format = "PNG"
    img.save()
    img.pack()
    return img


def material_site(mat, img):
    nome = mat.name + "_GLB"
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    uvn = nt.nodes.new("ShaderNodeUVMap")
    uvn.uv_map = UV_NOME
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(uvn.outputs["UV"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    orig = bsdf(mat)
    for k in ("Roughness", "Metallic", "IOR", "Transmission Weight", "Alpha"):
        b.inputs[k].default_value = orig.inputs[k].default_value
    if hasattr(mat, "surface_render_method"):
        m.surface_render_method = mat.surface_render_method
    return m


def objetos_exportados(root):
    return [o for o in [root] + list(root.children_recursive) if o.visible_get()]


def ajustar_transparencia(mats):
    guardado = []
    if TRANSPARENCIA_SITE == "transmissao":
        return guardado
    for m in mats:
        b = bsdf(m)
        if b is None:
            continue
        t = b.inputs["Transmission Weight"].default_value
        guardado.append((m, t, b.inputs["Alpha"].default_value, getattr(m, "surface_render_method", None)))
        if t <= 0:
            continue
        b.inputs["Transmission Weight"].default_value = 0.0
        if TRANSPARENCIA_SITE == "alpha":
            b.inputs["Alpha"].default_value = max(0.05, 1.0 - t * ALPHA_FORCA)
            if hasattr(m, "surface_render_method"):
                m.surface_render_method = "BLENDED"
    return guardado


def restaurar_transparencia(guardado):
    for m, t, a, metodo in guardado:
        b = bsdf(m)
        b.inputs["Transmission Weight"].default_value = t
        b.inputs["Alpha"].default_value = a
        if metodo is not None:
            m.surface_render_method = metodo


def reduzir_para_site():
    dg = bpy.context.evaluated_depsgraph_get()
    mods = []
    for nome, alvo in LIMITE_TRIANGULOS.items():
        o = bpy.data.objects.get(nome)
        if o is None or o.type != "MESH":
            continue
        me = o.evaluated_get(dg).to_mesh()
        me.calc_loop_triangles()
        n = len(me.loop_triangles)
        o.evaluated_get(dg).to_mesh_clear()
        if n <= alvo:
            continue
        m = o.modifiers.new("site_reduzir", "DECIMATE")
        m.decimate_type = "COLLAPSE"
        m.ratio = alvo / n
        m.use_collapse_triangulate = True
        mods.append((o, m))
        print("[PIELLI GLB] %s: %d -> ~%d triangulos so no .glb" % (nome, n, alvo))
    return mods


def exportar(root, flange, mat_grad, img):
    ocultos = []
    for o in root.children:
        if o.get("grupo") == "liner" and not o.hide_viewport and (o.hide_get() or o.hide_render):
            ocultos.append((o, o.hide_get(), o.hide_render))
            o.hide_set(False)
            o.hide_render = False
    objs = objetos_exportados(root)
    trocas = []
    if mat_grad and img:
        m_site = material_site(mat_grad, img)
        for s in flange.material_slots:
            if s.material == mat_grad:
                trocas.append((s, s.material))
                s.material = m_site

    posicoes = []
    explodida_agora = not root.get("previa") and any(abs(o.location.z) > 1e-6 for o in root.children)
    for o in root.children:
        if explodida_agora or "explode_dy" not in o.keys():
            o["explode_dy"] = o.location.z
        posicoes.append((o, o.location.z))
        o.location.z = 0.0
    sem_explosao = not any(abs(o.get("explode_dy", 0.0)) > 1e-6 for o in root.children)
    cenas = bpy.data.collections.get(COLL_CENAS)
    cams = [o for o in cenas.all_objects if o.type == "CAMERA" and o.visible_get()] if cenas else []

    mats = {s.material for o in objs if o.type == "MESH" for s in o.material_slots if s.material}
    guardado = ajustar_transparencia(mats)
    img_alpha = None
    if trocas:
        b = bsdf(m_site)
        alpha = b.inputs["Alpha"].default_value
        if alpha < 1.0:
            img_alpha = img.copy()
            img_alpha.name = TEXTURA.replace(".png", "") + "_site"
            px = np.empty(len(img_alpha.pixels), dtype=np.float32)
            img_alpha.pixels.foreach_get(px)
            px[3::4] = alpha
            img_alpha.pixels.foreach_set(px)
            img_alpha.alpha_mode = "STRAIGHT"
            tex = next(n for n in m_site.node_tree.nodes if n.type == "TEX_IMAGE")
            tex.image = img_alpha
            m_site.node_tree.links.new(tex.outputs["Alpha"], b.inputs["Alpha"])

    sel = [o for o in bpy.context.view_layer.objects if o.select_get()]
    ativo = bpy.context.view_layer.objects.active
    caminho = os.path.join(pasta(), ARQUIVO_GLB)
    reduzidos = reduzir_para_site()
    try:
        for o in sel:
            o.select_set(False)
        for o in objs + cams:
            o.select_set(True)
        bpy.context.view_layer.objects.active = root
        bpy.ops.export_scene.gltf(
            filepath=caminho,
            export_format="GLB",
            use_selection=True,
            export_extras=True,
            export_yup=True,
            export_apply=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
            export_image_format="AUTO",
            export_animations=False,
            export_cameras=bool(cams),
            export_lights=False,
            export_draco_mesh_compression_enable=False,
        )
    finally:
        restaurar_transparencia(guardado)
        for o, m in reduzidos:
            o.modifiers.remove(m)
        for o, h, hr in ocultos:
            o.hide_set(h)
            o.hide_render = hr
        if img_alpha is not None:
            bpy.data.images.remove(img_alpha)
        for o, z in posicoes:
            o.location.z = z
        for s, m in trocas:
            s.material = m
        for o in objs + cams:
            o.select_set(False)
        for o in sel:
            o.select_set(True)
        bpy.context.view_layer.objects.active = ativo
    return caminho, len(objs), sem_explosao, len(cams)


def main():
    root = bpy.data.objects.get(ROOT)
    flange = bpy.data.objects.get(FLANGE)
    if root is None or flange is None:
        print("[PIELLI GLB] nao achei %s ou %s" % (ROOT, FLANGE))
        return
    mat_grad = material_gradiente(flange)
    img = bpy.data.images.get(TEXTURA)
    if FAZER_BAKE:
        if mat_grad is None:
            print("[PIELLI GLB] a flange nao tem gradiente ligado no Base Color; nada para fazer bake")
        else:
            uv_planar(flange)
            img = bake(flange, mat_grad)
            print("[PIELLI GLB] gradiente salvo em %s e embutido no .blend" % img.filepath_raw)
    if EXPORTAR:
        caminho, n, sem_explosao, ncam = exportar(root, flange, mat_grad, img)
        print("[PIELLI GLB] exportado: %s (%d objetos, %d cameras)" % (caminho, n, ncam))
        if sem_explosao:
            print("[PIELLI GLB] atencao: explode_dy saiu 0 em tudo; rode o script principal com VISTA_EXPLODIDA = True antes de exportar")


main()
