"""Décor panoramique du jeu et scène Blender modifiable.
blender -b -t 6 --factory-startup -P sculpture/haras.py -- /tmp/haras panorama
Pour le cheval et les autres maillages, voir atelier_blender.py.
"""
from pathlib import Path
import bpy, bmesh, math, sys, random
from math import sin,cos,pi,radians
from mathutils import Vector
from collections import defaultdict
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]).resolve()
out.mkdir(parents=True,exist_ok=True)
here=Path(__file__).resolve().parent
mode=args[1] if len(args)>1 else 'panorama'
rng=random.Random(149)
rand=rng.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=12
sc.cycles.use_denoising=False
sc.cycles.max_bounces=2
sc.cycles.diffuse_bounces=1
sc.cycles.glossy_bounces=1
sc.cycles.sample_clamp_indirect=1.5
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-.25
def linear(h):
    if type(h)!=str:return h
    return tuple(((int(h[k:k+2],16)/255+.055)/1.055)**2.4 for k in (0,2,4))
mats={}
def mat(h,metal=0,rough=.75):
    if h in mats:return mats[h]
    m=bpy.data.materials.new(str(h))
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*linear(h),1)
    p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    mats[h]=m
    return m
def collection(name,parent=sc.collection):
    c=bpy.data.collections.new(name);parent.children.link(c);return c
def newmesh(name,verts,faces,col,colors,coll,smooth=False):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    me.update()
    ob=bpy.data.objects.new(name,me);coll.objects.link(ob)
    idx={}
    for c in col:
        if c not in idx:
            idx[c]=len(idx);me.materials.append(mat(c))
    if colors:me.polygons.foreach_set('material_index',[idx[c] for c in colors])
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return ob
lots=defaultdict(lambda:[[],[],[]])
def add(group,v,faces,color):
    vv,ff,cc=lots[group]
    n=len(vv)
    vv.extend(v)
    ff.extend([tuple(i+n for i in f) for f in faces]);cc.extend([color]*len(faces))
def make_scene(coll):
    for group,(v,f,c) in lots.items():
        newmesh(group,v,f,c,c,coll)
    lots.clear()
def box(gr,p,d,c,rot=0):
    x,y,z=p
    u,v,w=[i/2 for i in d]
    a,b=cos(rot),sin(rot)
    add(gr,[(x+i*a-j*b,y+i*b+j*a,z+k) for k in (-w,w) for i,j in [(-u,-v),(u,-v),(u,v),(-u,v)]],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def branch(gr,p,q,r,t,c,n=7):
    a=Vector(p);b=Vector(q);d=(b-a).normalized()
    x=d.orthogonal().normalized();y=d.cross(x)
    ring=[x*cos(i*2*pi/n)+y*sin(i*2*pi/n) for i in range(n)]
    add(gr,[v+s*k for v,s in [(a,r),(b,t)] for k in ring],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],c)
def ico(n):
    m=bmesh.new();bmesh.ops.create_icosphere(m,subdivisions=n,radius=1)
    m.verts.index_update();out=([tuple(x.co) for x in m.verts],[tuple(x.index for x in t.verts) for t in m.faces]);m.free();return out
balls=[ico(1),ico(2)]
def blob(gr,p,r,c,noise=.11,n=0):
    x,y,z=p;w,d,h=r
    v,ff=balls[n];s=rand(-1,1)*pi;a,b=cos(s),sin(s)
    vv=[]
    for i,j,k in v:
        t=rand(1-noise,1+noise)
        vv.append((x+(a*i*w-b*j*d)*t,y+(b*i*w+a*j*d)*t,z+k*h*t))
    add(gr,vv,ff,c)
def light(name,typ,p,target,power,color,size):
    da=bpy.data.lights.new(name,typ);da.energy=power;da.color=linear(color)
    if typ=='SUN':da.angle=size
    else:da.shape='DISK';da.size=size
    ob=bpy.data.objects.new(name,da);sc.collection.objects.link(ob);ob.location=p
    ob.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return ob
def sky():
    sc.world=w=bpy.data.worlds.new("Fin d'après-midi");w.use_nodes=True
    n=w.node_tree.nodes;link=w.node_tree.links.new
    def node(t):return n.new('ShaderNode'+t)
    def mathnode(op,x,y):
        m=node('Math');m.operation=op;link(x,m.inputs[0]);m.inputs[1].default_value=y;return m.outputs[0]
    def ramp(x,items):
        r=node('ValToRGB');cr=r.color_ramp;cr.elements.remove(cr.elements[1])
        for i,(p,c) in enumerate(items):
            e=cr.elements.new(p) if i else cr.elements[0];e.position=p;e.color=(*linear(c),1)
        link(x,r.inputs[0]);return r.outputs[0]
    v=node('TexCoord').outputs['Generated']
    split=node('SeparateXYZ');link(v,split.inputs[0])
    h=mathnode('MULTIPLY',split.outputs['Z'],1)
    base=ramp(h,[(0,'ffe8c8'),(.1,'cfeaff'),(.27,'60a9e3'),(.70,'377ae1'),(1,'1754b4')])
    noise=node('TexNoise');noise.inputs['Scale'].default_value=6;noise.inputs['Detail'].default_value=5;noise.inputs['Roughness'].default_value=.57
    mapping=node('VectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(1,1,2.4)
    link(v,mapping.inputs[0]);link(mapping.outputs[0],noise.inputs[0])
    clouds=ramp(noise.outputs[0],[(.48,'000000'),(.62,'fafafa')])
    mix=node('MixRGB');link(clouds,mix.inputs[0]);link(base,mix.inputs[1]);mix.inputs[2].default_value=(1.35,1.15,.85,1)
    bg=n.get('Background');link(mix.outputs[0],bg.inputs['Color']);bg.inputs['Strength'].default_value=1.17
    light('Soleil couchant','SUN',(5,2,4),(0,0,0),4.3,'ffe2b7',.127)
sky()
camera=bpy.data.cameras.new('Objectif')
cam=bpy.data.objects.new('Caméra',camera);sc.collection.objects.link(cam);sc.camera=cam
cam.location=(0,0,1.8);cam.rotation_euler=(pi/2,0,0);camera.clip_end=500
def render(name,w,h,format='WEBP',quality=93):
    sc.render.resolution_x=w;sc.render.resolution_y=h
    sc.render.filepath=str(out/name);sc.render.image_settings.file_format=format
    sc.render.image_settings.color_mode='RGB';sc.render.image_settings.quality=quality
    bpy.ops.render.render(write_still=True)

park=collection('01 • Le haras')
def landscape():
    box('Prés',(0,0,-.18),(540,540,.30),'99a861')
    for layer,(r,mn,mx,color) in enumerate([(215,32,55,'8da6b6'),(150,16,30,'799795'),(101,6,14,'779369')]):
        v=[];f=[];ph=rand(1,9)
        for i in range(321):
            a=2*pi*i/320;h=mn+(mx-mn)*(.44+.3*sin(7*a+ph)+.23*sin(19*a)+.08*cos(46*a+ph)+rand(-.064,.064))
            for j in range(5):
                d=r*(.54+j*.114)+rand(-2,2)
                v.append((d*sin(a),d*cos(a),h*(1-(1-j*.25)**1.5)-.9))
            if i:
                for j in range(4):
                    k=i*5+j;f.extend([(k-5,k,k+1),(k-5,k+1,k-4)])
        add('Monts • '+str(layer),v,f,color)
    for i in range(345):
        a=rand(0,2*pi);d=rand(65,103)
        blob('Sous-bois',(d*sin(a),d*cos(a),rand(-.5,2)),(rand(2,7),rand(2,6),rand(3,8)),rng.choice(['6b8854','92a961','4f774e','96a154','708f65']))
    sets=[('34584c','4e7455','628450','86a359'),('355f52','518055','75a056','adb85b'),('615831','8a7a31','c39839','e0b547'),('284f49','376853','54784c','78915c'),('714427','94552f','cc7537','e19941')]
    for j in range(145):
        a=(j+rand(0,.8))/145*2*pi;r=rand(29,70)
        x,y=r*sin(a),r*cos(a)
        if any(abs((a-u+pi)%(2*pi)-pi)<.26 and r<49 for u in (0,1.35,-1.47,3.10)):continue
        h=rand(4,11.3);sw=rng.choice([0,1,0,1,3,0,1,2,4])
        pal=sets[sw];dx,dy=rand(-.4,.4),rand(-.4,.4)
        branch('Troncs',(x,y,-.15),(x+dx,y+dy,h*.85),.025*h,.009*h,'59473a')
        tall=rand(0,1)<.25
        for br in range(7):
            ang=br*2.39
            w=(.08 if tall else .245)*h*rand(.55,1.08)*(1-br*.095)
            cx=x+dx+cos(ang)*w;cy=y+dy+sin(ang)*w;cz=h*(.50+br*.072)
            branch('Troncs',(x+dx*.5,y+dy*.5,cz-h*.22),(cx,cy,cz),h*.013,.012,'5c493a')
            k=(.10 if tall else .186)*h*(1-br*.031)
            blob('Feuillage',(cx,cy,cz),(k,k,k*1.12),pal[br//3],.21,1)
            for i in range(14):
                a2=rand(-pi,pi);d=rand(.54,1.12);t=k*rand(.27,.59)
                blob('Bouquets',(cx+cos(a2)*d*k,cy+sin(a2)*d*k,cz+k*rand(-.42,1.14)),(t,t,t*rand(.7,1.36)),pal[rng.choice([1,1,2,2,2,3])],.19)
    for i in range(410):
        a=rand(0,2*pi);d=rand(22,39);w=rand(.5,1.66)
        blob('Haies',(d*sin(a),d*cos(a),.12),(w,w*.7,w*.69),rng.choice(['627f41','899841','597243','969942','668334']),.24,1)
    for a,r in [(0,44),(1.31,55),(3.10,45)]:
        barn(a,r)
    for i in range(-5,6):
        d=39+i*1.6;h=rand(7.7,13.4);branch('Cyprès',(-d,i*3,-.25),(-d,i*3,h*.75),.19,.06,'503d2c')
        for k in range(10):blob('Cyprès',(-d+rand(-.15,.15),i*3+rand(-.25,.25),h*(.21+k*.08)),(1.05-.059*k,1.05-.059*k,h*.13),rng.choice(['284b40','416442','2c5340']),.15,1)
    for i in range(96):
        a=i*pi/48;b=(i+1)*pi/48;d=24
        x,y=sin(a)*d,cos(a)*d
        box('Paddocks',(x,y,.61),(.16,.18,1.3),'a38461',-a)
        for h in (.48,1.07):branch('Paddocks',(x,y,h),(sin(b)*d,cos(b)*d,h),.064,.064,'c7aa72',5)
def barn(a,r):
    gr='Écurie '+str(round(a,2));A,B=cos(a),sin(a)
    def pos(x,y,z):return (x*A+(r+y)*B,-x*B+(r+y)*A,z)
    def cube(x,y,z,w,d,h,c):box(gr,pos(x,y,z),(w,d,h),c,-a)
    def roof(x,y,z,w,d,h):
        u,v=w/2,d/2
        add(gr,[pos(x+i,y+j,z+k) for i,j,k in [(-u,-v,0),(u,-v,0),(u,v,0),(-u,v,0),(-u+h*.45,0,h),(u-h*.45,0,h)]],[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(3,2,1,0)],'374656')
        cube(x,y,z+h,w-.85*h,.16,.13,'77858a')
    cube(0,0,1.95,29,6,4,'e0b77b');roof(0,0,3.91,30,7.2,2.68)
    for i in range(-5,6):
        x=i*2.55;cube(x,-3.04,1.4,1.97,.2,2.75,'45342e')
        cube(x,-3.18,.66,1.88,.18,1.32,'8e472d')
        cube(x,-3.28,1.32,1.90,.12,.12,'efe3cc')
        for s in [-1,1]:cube(x+s,-3.20,1.53,.1,.15,3.1,'f7e9c9')
        cube(x,-3.2,2.95,2.53,.26,.23,'fff7db')
        if i%2==0:
            cube(x,-2.36,5.03,1.58,1.48,1.49,'eeddb4')
            cube(x,-3.12,5.02,.92,.16,1.03,'435862')
            roof(x,-2.34,5.75,2,1.9,.75)
    for x in [-12,12]:
        cube(x,0,3.36,5.2,7,6.82,'c6865a');roof(x,0,6.69,6.22,8,3.1)
        for k in [-1,1]:
            cube(x+k,-3.55,4.6,1.12,.17,1.87,'364653')
            cube(x+k,-3.61,5.55,1.47,.24,.21,'ffebce')
            cube(x+k,-3.61,3.61,1.47,.24,.21,'ffebce')
            cube(x+k,-3.66,4.7,1.06,.08,.075,'e9dcc1')
        cube(x,0,9.17,.98,.85,2.15,'ad6045')
    cube(0,0,5.43,4.25,4,4.7,'f5e1ba')
    for i in range(-1,2):cube(i,-2.03,7.08,.72,.21,1.16,'434952')
    roof(0,0,7.72,5.1,5.1,3.44)
    branch(gr,pos(0,0,10.8),pos(0,0,12.6),.07,.04,'443c37')
    add(gr,[pos(0,0,12.55),pos(0,0,11.76),pos(1.7,-.02,12.06)],[(0,1,2)],'b42d2b')
landscape()
make_scene(park)
if mode=='panorama':
    camera.type='PANO';camera.panorama_type='EQUIRECTANGULAR'
    camera.latitude_min=-.096;camera.latitude_max=.739
    render('haras.webp',4096,544)
else:
    exec(compile((here/'atelier_blender.py').read_text(encoding='utf8'),'atelier_blender.py','exec'))
