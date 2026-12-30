"""Maillages pédagogiques et cheval au repos, chargés par haras.py."""
import base64,json
import numpy as np
from math import sqrt
decode=lambda x,t:np.frombuffer(base64.b64decode(x),t)
modeles=here.parent/'modeles'
if not modeles.is_dir():
    modeles=here.parent/'dist'/'modeles'

def meshes(f):
    for item in json.loads((modeles/(f+'.json')).read_text()):
        lo=np.array(item['lo']);hi=np.array(item['hi'])
        p=lo+(hi-lo)*decode(item['p'],'<u2').reshape(-1,3)/65535
        i=decode(item['i'],'<u2' if len(p)<65536 else '<u4').reshape(-1,3).astype(int)
        if item.get('mir'):
            i=np.vstack((i,i[:,::-1]+len(p)))
            p=np.vstack((p,p*[1,1,-1]))
        yield item,p,i
def smooth(a,b,p):
    x=np.clip((p-a)/(b-a),0,1);return x*x*(3-2*x)
colours={'corps':'844323','criniere':'221719','toupet':'271818','queue':'241819','tapis':'be1739','quartier':'512510','taquet':'482818','siege':'64351e','panneau':'3a2218','etriviere':'361b13','fer':'677276','fourchette':'92583b','sole':'dbb884','ligne-blanche':'e1c98d','paroi':'78583c','clous':'ccccce'}
def coat(ob,p):
    m=mat('844323')
    tree=m.node_tree;link=tree.links.new;bs=tree.nodes['Principled BSDF']
    bs.inputs['Roughness'].default_value=.42
    bs.inputs['Sheen Weight'].default_value=.17
    attr=tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Bai'
    link(attr.outputs[0],bs.inputs['Base Color'])
    noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=370
    b=tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.20;b.inputs['Distance'].default_value=.001
    link(noise.outputs[0],b.inputs['Height']);link(b.outputs[0],bs.inputs['Normal'])
    a=ob.data.color_attributes.new(name='Bai',type='FLOAT_COLOR',domain='POINT')
    x,y,z=p.T
    f=np.maximum(1.-smooth(.52,.84,y),smooth(1.31,1.48,x)*.9)
    f=np.maximum(f,smooth(2.15,2.38,y)*.75)
    c=np.array(linear('90431d'))[None,:]*(1-f[:,None])+f[:,None]*np.array(linear('21181c'))
    star=(1-smooth(.008,.028,abs(z)))*smooth(1.18,1.27,x)*smooth(1.94,1.99,y)*smooth(2.12,2.03,y)
    c=c*(1-star[:,None])+star[:,None]*.91
    a.data.foreach_set('color',np.c_[c,np.ones(len(p))].astype('f').ravel())
def martial(f,it):
    name=it['nom'];metal=name in ('fer','clous','mors','c-etrier','etrier','couteau','boucles','boucles-filet') or it.get('mat')=='metal'
    color=it.get('col','').lstrip('#') or ('d9d4c2' if metal else 'e6d4ad' if f=='squelette' else colours.get(name,'341d15'))
    mat(color,.85 if metal else 0,.26 if metal else .52)
    return color
def model(f,coll):
    for it,p,i in meshes(f):
        name=it['nom']
        color=martial(f,it)
        ob=newmesh(name,[(x,-z,y) for x,y,z in p],i.tolist(),[color],None,coll,True)
        ob['source']=f+'.json';ob['piece']=name
        if name=='corps':coat(ob,p)
def foot(x,z):
    front=x>0;v=[];faces=[]
    for j in range(2):
        for k in range(24):
            a=k*pi/12;v.append((x+(.002 if j else .026)+(.082 if j else .105)*cos(a),.004+j*(.08+.023*cos(a)),z+.064*sin(a)))
    for k in range(24):
        q=(k+1)%24;faces.append((k,k+24,q+24,q))
    faces.extend([tuple(range(24)),tuple(range(47,23,-1))])
    return np.array(v),faces
def extra(coll):
    for s in (-1,1):
        for x,z in [(.53,.133),(-.694,.138)]:
            p,faces=foot(x,z*s)
            newmesh('Sabot',[(x,-z,y) for x,y,z in p],faces,['463430'],None,coll,True)
        for name,center,r,color in [('Œil',(1.1724,1.941,.0815*s),(.026,.026,.025),'100b08'),('Reflet',(1.183,1.950,.103*s),(.005,.005,.005),'fffeee')]:
            v,faces=balls[1];p=np.array(center)+np.array(v)*r
            mat(color,0,.15)
            newmesh(name,[(x,-z,y) for x,y,z in p],faces,[color],None,coll,True)
repos=collection('02 • Cheval équipé')
for f in ['cheval','selle','filet']:
    model(f,collection(f,repos))
extra(repos)
ground=collection('03 • Carrière')
box('Sable',(0,0,-.055),(37,31,.1),'d5b081')
sand=mat('d5b081')
nodes=sand.node_tree.nodes;link=sand.node_tree.links.new
ns=nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=210;ns.inputs['Detail'].default_value=5
bu=nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.47;bu.inputs['Distance'].default_value=.033
link(ns.outputs[0],bu.inputs['Height']);link(bu.outputs[0],nodes['Principled BSDF'].inputs['Normal'])
for y in (-15,15):
    for x in range(-18,19,3):box('Lice',(x,y,.66),(.14,.14,1.32),'f5eddd')
    for h in (.56,1.14):box('Lice',(0,y,h),(36,.10,.14),'fff6eb')
make_scene(ground)
light('Lumière de face','AREA',(2,-5,6),(0,0,1.7),580,'fff5e3',5)
light('Contre-jour','AREA',(-3,1,5),(0,0,1.6),460,'ffdba9',3)
camera.type='PERSP'
cam.location=(1.38,-6.8,1.23)
target=Vector((.20,0,1.13))
cam.rotation_euler=(target-Vector(cam.location)).to_track_quat('-Z','Y').to_euler()
camera.lens=47;camera.dof.use_dof=True
camera.dof.focus_distance=(target-Vector(cam.location)).length
camera.dof.aperture_fstop=.86
sc.cycles.samples=6 if mode=='test' else 56
if mode!='atelier':
    render('cheval.webp',900 if mode=='test' else 1800,544 if mode=='test' else 1088,quality=95)
else:
    sc.render.resolution_x=1800
    sc.render.resolution_y=1088
    sc.render.image_settings.file_format='WEBP'
if mode!='test':
    source=collection('04 • Bibliothèque des maillages au repos')
    source.hide_render=True;source.hide_viewport=True
    for path in sorted(modeles.glob('*.json')):
        f=path.stem;c=collection('Modèle • '+f,source)
        model(f,c)
        if f=='cheval':extra(c)
        c.hide_viewport=True;c.hide_render=True
    sc.render.filepath='//cheval.webp'
    sc.cycles.samples=48
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.region_3d.view_perspective='CAMERA'
                area.spaces.active.overlay.show_overlays=False
                area.spaces.active.shading.color_type='MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Haras.blend'),compress=True)
