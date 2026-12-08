import bpy
import os

ROOT = "NIDO"
CENAS = "NIDO_cenas"
ARQUIVO = "//nido.glb"
CAMERAS = True
DRACO = False


def restaurar_pose():
    root = bpy.data.objects[ROOT]
    n = 0
    for o in [root] + list(root.children_recursive):
        if "_pose_orig" in o.keys():
            v = list(o["_pose_orig"])
            o.location = v[0:3]
            o.rotation_euler = v[3:6]
            del o["_pose_orig"]
            n += 1
    bpy.context.view_layer.update()
    return n


def desfazer_corte():
    n = 0
    for o in [o for o in bpy.data.objects if o.get("nido_corte")]:
        me = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if me is not None and me.users == 0:
            bpy.data.meshes.remove(me)
        n += 1
    for o in bpy.data.objects:
        if "_oculto_preview" in o.keys():
            v = list(o["_oculto_preview"])
            o.hide_viewport = bool(v[0])
            o.hide_render = bool(v[1])
            del o["_oculto_preview"]
    return n


def brilho_alca():
    for m in bpy.data.materials:
        if m.get("alca_brilho") and m.use_nodes:
            b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
            b.inputs["Emission Strength"].default_value = m.get("brilho_forca", 1.2)
        if "forca_base" in m.keys() and m.use_nodes:
            b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if b:
                b.inputs["Emission Strength"].default_value = m["forca_base"]


def main():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    desfazer_corte()
    n = restaurar_pose()
    brilho_alca()
    root = bpy.data.objects[ROOT]
    objs = [root] + list(root.children_recursive)
    cams = []
    c = bpy.data.collections.get(CENAS)
    if CAMERAS and c:
        cams = sorted([o for o in c.objects if o.type == "CAMERA"], key=lambda o: o.get("ordem", 0))
    sel = list(bpy.context.selected_objects)
    act = bpy.context.view_layer.objects.active
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in objs + cams:
        if o.name in bpy.context.view_layer.objects:
            o.select_set(True)
    bpy.context.view_layer.objects.active = root
    path = bpy.path.abspath(ARQUIVO)
    try:
        bpy.ops.export_scene.gltf(
            filepath=path,
            export_format="GLB",
            use_selection=True,
            use_visible=False,
            export_extras=True,
            export_cameras=bool(cams),
            export_lights=False,
            export_yup=True,
            export_apply=True,
            export_materials="EXPORT",
            export_animations=False,
            export_draco_mesh_compression_enable=DRACO,
        )
    finally:
        for o in bpy.context.view_layer.objects:
            o.select_set(o in sel)
        bpy.context.view_layer.objects.active = act
    print("[NIDO] exportado: %s (%.1f MB, %d objetos, %d cameras%s)" % (
        path, os.path.getsize(path) / 1e6, len(objs), len(cams), ", pose de preview desfeita" if n else ""))


main()
