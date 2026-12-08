import bpy
import os
from mathutils import Matrix

PRODUCT = "ZENI_produto"
ARQUIVO = "//zeni.glb"
ZERAR_POSICAO = True
CAMERAS = True
DRACO = False
LED_MATERIAL = "ZENI_mat_icone_led"


def desfazer_preview():
    n = 0
    for o in [o for o in bpy.data.objects if o.get("_zeni_preview")]:
        me = o.data if o.type == "MESH" else None
        bpy.data.objects.remove(o, do_unlink=True)
        if me and me.users == 0:
            bpy.data.meshes.remove(me)
        n += 1
    for o in bpy.data.objects:
        if "_oculto_preview" in o.keys():
            v = o["_oculto_preview"]
            o.hide_viewport = bool(v[0])
            o.hide_render = bool(v[1])
            del o["_oculto_preview"]
            n += 1
    m = bpy.data.materials.get(LED_MATERIAL)
    if m and "forca_base" in m.keys() and m.use_nodes:
        b = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None)
        if b:
            b.inputs["Emission Strength"].default_value = m["forca_base"]
    return n


def main():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    previa = desfazer_preview()
    prod = bpy.data.objects[PRODUCT]
    objs = [o for o in [prod] + list(prod.children_recursive) if o.type != "LIGHT"]
    if not CAMERAS:
        objs = [o for o in objs if o.type != "CAMERA"]
    cams = [o for o in objs if o.type == "CAMERA"]
    sel = [o for o in bpy.context.selected_objects]
    act = bpy.context.view_layer.objects.active
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in objs:
        if o.name in bpy.context.view_layer.objects:
            o.select_set(True)
    bpy.context.view_layer.objects.active = prod
    old = (prod.location.copy(), prod.rotation_mode, prod.rotation_euler.copy(), prod.rotation_quaternion.copy(), prod.scale.copy())
    if ZERAR_POSICAO:
        prod.matrix_world = Matrix.Identity(4)
        bpy.context.view_layer.update()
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
            export_texcoords=True,
            export_normals=True,
            export_tangents=False,
            export_materials="EXPORT",
            export_image_format="AUTO",
            export_animations=False,
            export_draco_mesh_compression_enable=DRACO,
        )
    finally:
        prod.location, prod.rotation_mode, prod.rotation_euler, prod.rotation_quaternion, prod.scale = old
        for o in bpy.context.view_layer.objects:
            o.select_set(o in sel)
        bpy.context.view_layer.objects.active = act
        bpy.context.view_layer.update()
    print("[ZENI] exportado: %s (%.1f MB, %d objetos, %d cameras%s)" % (
        path, os.path.getsize(path) / 1e6, len(objs), len(cams), ", previa desfeita" if previa else ""))


main()
