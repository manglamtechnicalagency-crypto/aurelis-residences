"""Blender 4.x. Run in an empty scene with --background --factory-startup.
Pass -- floor, -- tower, -- residence, -- premium or -- penthouse.
The resulting procedural source is a starting point for the artist.
"""
import bpy
import sys
import math
from pathlib import Path

root = Path(__file__).resolve().parents[1]
kind = sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "tower"
assert kind in {"tower", "floor", "residence", "premium", "penthouse"}
# Exclude factory objects without deleting user content.
collection = bpy.data.collections.new("Aurelis " + kind)
bpy.context.scene.collection.children.link(collection)
cache = {}

def finish(name, rgb, rough=.45, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    return mat

stone = finish("Travertine", (.81,.72,.58))
walnut = finish("Walnut", (.26,.104,.055))
metal = finish("Champagne", (.65,.42,.17), .27, .83)
glass = finish("Glazing", (.32,.49,.57), .13)
glass.node_tree.nodes.get("Principled BSDF").inputs["Transmission Weight"].default_value = .86
fabric = finish("Linen", (.89,.79,.64), .78)
green = finish("Sage", (.14,.21,.15))
window = finish("Apartment", (.43,.28,.16), .22,.18)
tex = window.node_tree.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(str(root/"public/images/glass.webp"))
window.node_tree.links.new(tex.outputs["Color"],window.node_tree.nodes.get("Principled BSDF").inputs["Base Color"])

def part(name, mat, x, z, y, w, d, h, bevel=.02, circle=False):
    # Three coordinates (x, height, depth) are converted to Blender Z-up.
    key = (mat.name,w,d,h,bevel,circle)
    if key in cache:
        obj = bpy.data.objects.new(name, cache[key])
        collection.objects.link(obj)
    else:
        if circle:
            bpy.ops.mesh.primitive_cylinder_add(vertices=32)
        else:
            bpy.ops.mesh.primitive_cube_add()
        obj = bpy.context.object
        for col in list(obj.users_collection):
            col.objects.unlink(obj)
        collection.objects.link(obj)
        obj.dimensions=(w,h,d)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(mat)
        if bevel:
            mod=obj.modifiers.new("Edge radius","BEVEL")
            mod.width=bevel
            mod.segments=4
            bpy.ops.object.modifier_apply(modifier=mod.name)
        cache[key]=obj.data
    obj.name=name
    obj.location=(x,-y,z)
    return obj

def pot(x,z,y):
    part("Planter",stone,x,z+.27,y,.65,.54,.65,.05,True)
    for i in range(9):
        a=math.tau*i/9
        leaf=part("Leaf",green,x+.23*math.sin(a),z+.87,y+.23*math.cos(a),.21,.94,.25,.1)
        leaf.rotation_euler=(.44*math.cos(a),.44*math.sin(a),a)

def level(i,z):
    offset=math.sin(.55*i)*1.25
    w=28+math.cos(.55*i)*1.6
    part("Balcony",stone,offset,z,0,w,.38,20,.17)
    part("Edge",metal,offset,z-.21,0,w-.12,.07,19.85)
    for side in (-1,1):
        for j in (-1,1):
            part("Windows",window,5.5*j,z+1.62,side*7,11,3.16,.12)
            part("Side glazing",window,side*11,z+1.62,3.5*j,.14,3.16,7)
        for j in range(-8,9):
            part("Frame",metal,j*1.375,z+1.6,side*7.08,.09,3.2,.16)
        part("Pier",stone,-side*6.5,z+1.7,side*7.58,2.35,3.4,1.3)
        for j in range(8):
            part("Fin",metal,-side*(5.45+j*.29),z+1.7,side*8.27,.12,3.4,.32)
        part("Glass rail",glass,offset,z+.72,side*9.78,w-.42,1.08,.04)
        part("Handrail",metal,offset,z+1.28,side*9.78,w-.42,.05,.05)
        part("Side rail",glass,offset+side*(w/2-.2),z+.72,0,.04,1.08,19.56)
        pot(offset+side*(w/2-1.4),z+.19,8*side)

def plan(w,pent):
    part("Floor",walnut,0,-.16,.5 if pent else 0,w*2,.32,15 if pent else 14)
    part("Rear wall",stone,0,.8,-7,w*2,1.6,.18)
    for x in (-3,0,3):
        part("Partition",stone,x,.8,-4,.18,1.6,6)
    for side in (-1,1):
        part("Wall",stone,side*(w+4.6)/2,.8,-1,w-4.6,1.6,.18)
        part("Window",glass,side*w,.8,-1,.08,1.6,12)
        pot(side*(w-1),0,6)
        x=side*(w+3)/2
        part("Bed" if not pent or side<0 else "Daybed",fabric,x,.53,-4,3,1,3.2,.22)
        part("Headboard",walnut,x,.86,-5.65,4.5,1.72,.21)
        part("Throw",green,x,1.04,-3,3,.13,1,.05)
        for s in (-1,1):
            part("Pillow",fabric,x+s*.7,1.12,-5,1.3,.23,.73,.11)
            part("Lamp",metal,x+s*1.95,1.13,-5,.37,.47,.37,.08,True)
    for j in range(5):
        part("Shelf",walnut,-2.63,.3+j*.52,-4,.57,.07,5)
    part("Bath",stone,1.5,.4,-5,2.42,.8,2.85,.15,pent)
    part("Water",glass,1.5,.8,-5,2.22,.06,2.65,.02,pent)
    for i in range(-1,2):
        part("Sofa",fabric,-5.8,.45,2+i*1.14,1.3,.82,1.14,.14)
        part("Cushion",green,-6.22,.96,2+i*1.14,.38,.64,.92,.15)
        for s in (-1,1):
            part("Chair",green,(4 if pent else 2)+i,.45,2+s*1.16,.79,.9,.75,.1)
    part("Coffee table",stone,-4,.29,2,1.62,.58,1.62,.04,True)
    part("Dining table",stone,4 if pent else 2,.94,2,3.68,.19,1.46)
    part("Kitchen",walnut,w-.64,.54,1.78,1.16,1.05,5.27)
    part("Island",stone,w-3,.56,1.8,1.44,1.12,3.8)
    part("Balcony",glass,0,.53,8 if pent else 7,w*2,1.06,.06)

if kind=="tower":
    part("Lobby",glass,0,3,0,24,6,18)
    for i in range(1,21):
        level(i,6+(i-1)*3.4)
    part("Roof",stone,0,74,0,27,.46,20)
    part("Lounge",window,0,75.9,-2,18,3.5,8)
    part("Crown",stone,0,77.8,-2,22,.46,12)
elif kind=="floor":
    level(9,0)
else:
    plan({"premium":10,"penthouse":11}.get(kind,9),kind=="penthouse")
out=root/"public/models"
out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
for obj in collection.objects:
    obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/(kind+".glb")),use_selection=True,export_format="GLB",export_yup=True)
