"""Blender 4.5 furniture kit. Run in a factory-startup scene or via bpy.
Coordinates below are Y-up. A unit bounding box lets the showroom fit each
piece to the dimensions of its bay without duplicating the source geometry.
"""
from math import cos, sin, pi, tau, copysign
from pathlib import Path
import bpy
import bmesh

root = Path(__file__).resolve().parents[1]
out = root / "public/models"
out.mkdir(parents=True, exist_ok=True)
kit = bpy.data.collections.new("Aurelis collection")
bpy.context.scene.collection.children.link(kit)


class Form:
    def __init__(self):
        self.points, self.faces = [], []

    def sweep(self, path, rings, sides, loop=False):
        start = len(self.points)
        for i in range(rings):
            for j in range(sides):
                self.points.append(path(i / (rings if loop else rings-1), tau*j/sides))
        for i in range(rings if loop else rings-1):
            a, b = start + i*sides, start + (i+1) % rings*sides
            for j in range(sides):
                k = (j+1) % sides
                self.faces.append((a+j, a+k, b+k, b+j))
        if not loop:
            self.faces.extend([tuple(reversed(range(start, start+sides))),
                               tuple(range(start+(rings-1)*sides, start+rings*sides))])

    def save(self, name):
        def unit(v, k):
            return (v - low[k]) / (high[k] - low[k]) - .5
        low = [min(p) for p in zip(*self.points)]
        high = [max(p) for p in zip(*self.points)]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([(unit(x, 0), -unit(z, 2), unit(y, 1)) for x, y, z in self.points], [], self.faces)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        for face in mesh.polygons:
            face.use_smooth = True
        mesh.update()
        kit.objects.link(bpy.data.objects.new(name, mesh))


def soft(v, exponent=.55):
    return copysign(abs(v)**exponent, v)


def upholstered(chair):
    form = Form()
    # Two swept cushions with tapered bolsters, the back hugs the seat.
    for back in (False, True):
        if chair and not back:
            def seat(u, v):
                angle=pi*(u-.5)
                radius=soft(cos(angle),.42)
                return -.13+.93*radius*cos(v),.255+.24*soft(sin(angle),.57),.91*radius*sin(v)
            form.sweep(seat, 13, 28)
            continue
        def arc(u, v):
            a = (u-.5) * (3.84 if chair else 1.54)
            end = min(u, 1-u)
            taper = .21 + .79*(1 - max(0, 1-end*15)**2)**.5
            r = (0.58 if chair else 2.4) + (.32 if back else -.07)
            r += (.167 if back else .51)*soft(cos(v), .74)*taper
            h = (.57 if back else .245) + (.41 if back else .234)*soft(sin(v))*taper
            if back:
                h -= .175*abs(u*2-1)**3
            return -cos(a)*r, h, sin(a)*r
        form.sweep(arc, 30, 12)
    form.save("club" if chair else "crescent")


upholstered(False)
upholstered(True)

# Asymmetric pebble edge with a rolled lip.
top = Form()
profile = [(.003, -.5), (.94,-.5), (.984,-.46), (1,-.23), (1,.23),
           (.984,.46), (.94,.5), (.003,.5)]
def stone(u, v):
    r, y = profile[round(u*(len(profile)-1))]
    r *= 1+.109*cos(v*3-.4)+.043*sin(v*2)
    return r*cos(v), y, r*sin(v)
top.sweep(stone,len(profile),44)
top.save("pebble")

# A continuous luminous ribbon casts a wave around the dining table.
halo = Form()
def ribbon(u, v):
    a=tau*u
    r=1+.04*soft(cos(v))
    return r*cos(a), .128*sin(a*3)+.049*soft(sin(v)), r*sin(a)
halo.sweep(ribbon,72,8,True)
halo.save("halo")

arch = Form()
def architrave(u,v):
    a=pi*u
    r=1+.058*soft(cos(v), .3)
    return r*cos(a),r*sin(a),.078*soft(sin(v),.3)
arch.sweep(architrave,33,8)
arch.save("arch")

lantern=Form()
def paper(u,v):
    r=(.04+sin(pi*u)**.59)*(.965+.035*cos(v*16))
    return r*cos(v),u,r*sin(v)
lantern.sweep(paper,15,48)
lantern.save("lantern")

bpy.ops.object.select_all(action="DESELECT")
for obj in kit.objects:
    obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/"collection.glb"), use_selection=True,
    export_format="GLB", export_yup=True, export_materials="NONE", export_extras=False)
print("Exported",len(kit.objects),"forms")
