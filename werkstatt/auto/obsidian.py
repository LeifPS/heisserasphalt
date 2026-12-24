# Hypersportwagen "Obsidian" in Blender (bpy). Aufruf: python3 obsidian.py [bild]  -> obsidian.blend, obsidian.glb, obsidian.json (Teile fürs Spiel), Bilder /tmp/ob_*.png
# Spielkoordinaten: x links, y oben, z vorn. In Blender: (x, -z, y)
import bpy,bmesh,math,sys,json,base64,os,re
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HIER=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True);SC=bpy.context.scene
MATS={};KUPFER=(.80,.38,.16)
def mat(n,c=(.05,.05,.06),rau=.5,met=0,glas=0,leucht=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(*c,1);b.inputs["Roughness"].default_value=rau;b.inputs["Metallic"].default_value=met
    if glas:b.inputs["Transmission Weight"].default_value=.9;b.inputs["Base Color"].default_value=(.25,.3,.33,1);b.inputs["Roughness"].default_value=.02
    if leucht:b.inputs["Emission Color"].default_value=(*c,1);b.inputs["Emission Strength"].default_value=leucht
    if n=="Lack":b.inputs["Coat Weight"].default_value=1
    MATS[n]=m;m["f"]=c;return m
mat("Lack",(.012,.013,.017),.22,.55);mat("Schwarz",(.012,.012,.014),.45);mat("Carbon",(.03,.031,.035),.35);mat("Gitter",(.075,.078,.085),.4,.6);mat("Kupfer",KUPFER,.25,1);mat("Chrom",(.75,.77,.8),.15,1);mat("Felge",(.10,.10,.115),.3,1);mat("Reifen",(.014,.014,.015),.85);mat("Scheibe",(.33,.34,.36),.35,1)
mat("Glas",glas=1);mat("Licht_vorn",(.95,.98,1),.3,0,0,6);mat("Licht_hinten",(1,.03,.02),.3,0,0,5)
NR={"Lack":2,"Kupfer":3,"Chrom":3,"Felge":3,"Scheibe":3,"Glas":6,"Licht_vorn":7,"Licht_hinten":8}
B=lambda p:Vector((p[0],-p[2],p[1]))
def objekt(n,V,F,ms,glatt=True):
    me=bpy.data.meshes.new(n);me.from_pydata([B(v) for v in V],[],F);L=[]
    for i,p in enumerate(me.polygons):
        m=ms[i] if isinstance(ms,list) else ms
        if m not in L:L.append(m);me.materials.append(MATS[m])
        p.material_index=L.index(m);p.use_smooth=glatt
    o=bpy.data.objects.new(n,me);SC.collection.objects.link(o);bpy.context.view_layer.update();return o
def aktiv(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def anwenden(o):
    aktiv(o)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def subd(o,n):
    m=o.modifiers.new("s","SUBSURF");m.levels=m.render_levels=n;anwenden(o)
def nachaussen(o):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
def spiegel(o):
    m=o.modifiers.new("m","MIRROR");m.use_clip=True;m.merge_threshold=.002;anwenden(o)
def scharf(o,g=32):
    aktiv(o);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(g));anwenden(o)
T={}   # Spielteil -> Liste von Objekten
def teil(n,o):T.setdefault(n,[]).append(o);return o
# ---------- Karosserie: Käfig aus 16 Querschnitten mit je 9 Punkten, geglättet mit Subdivision ----------
ZS=[2.29,2.17,1.95,1.62,1.2,.96,.72,.3,-.1,-.5,-.86,-1.15,-1.45,-1.8,-2.1,-2.24]
R=[ # (x-Werte), (y-Werte)
 ([.52,.70,.82,.86,.86,.86,.87,.87,.87,.87,.86,.85,.85,.83,.78,.70],[.16,.14,.13,.13,.13,.13,.13,.13,.13,.13,.13,.14,.17,.24,.33,.38]),
 ([.60,.82,.945,.995,1.0,.985,.975,.97,.97,.98,1.0,1.02,1.035,1.01,.95,.84],[.20,.17,.16,.16,.16,.16,.16,.16,.16,.16,.16,.17,.20,.28,.38,.43]),
 ([.64,.86,.975,1.02,1.03,.99,.95,.925,.92,.935,.99,1.035,1.05,1.03,.97,.86],[.31,.31,.32,.33,.33,.32,.30,.29,.29,.31,.34,.36,.38,.42,.49,.53]),
 ([.64,.86,.975,1.02,1.03,.985,.935,.895,.885,.91,.985,1.04,1.055,1.04,.98,.87],[.42,.44,.47,.51,.53,.52,.50,.49,.49,.51,.55,.57,.59,.61,.64,.66]),
 ([.60,.80,.93,.985,1.0,.975,.95,.935,.93,.945,.985,1.02,1.03,1.01,.95,.85],[.50,.545,.605,.675,.715,.705,.69,.69,.70,.725,.77,.80,.82,.82,.80,.78]),
 ([.50,.66,.78,.84,.855,.855,.86,.865,.865,.87,.875,.88,.88,.86,.81,.74],[.545,.60,.675,.755,.805,.80,.785,.785,.795,.82,.87,.905,.925,.915,.885,.865]),
 ([.36,.48,.56,.60,.60,.62,.66,.70,.70,.70,.68,.66,.64,.60,.56,.52],[.555,.605,.665,.725,.755,.765,.775,.78,.79,.82,.865,.885,.895,.895,.88,.862]),
 ([.18,.24,.28,.30,.30,.31,.33,.35,.35,.35,.34,.33,.32,.30,.28,.26],[.565,.62,.685,.745,.785,.80,.80,.80,.81,.83,.875,.89,.90,.902,.888,.868]),
 ([0]*16,[.57,.628,.695,.757,.80,.815,.815,.815,.82,.84,.88,.895,.905,.908,.893,.872])]
for r,k in((3,.4),(4,.8),(5,1),(6,1),(7,1),(8,1)):
    for i,d in enumerate((.055,.055,.045,.028,.008)):R[r][1][i]-=d*k      # flachere Nase
for r,d in((2,.028),(3,.045)):
    for i,f in((5,.4),(6,1),(7,1.15),(8,1.1),(9,.8),(10,.2)):R[r][0][i]-=d*f      # Taille in den Flanken
NS,NR_=len(ZS),len(R)
V=[(R[r][0][s],R[r][1][s],ZS[s]+(.0 if r else -.02 if s==0 else 0)) for s in range(NS) for r in range(NR_)]
idx=lambda s,r:s*NR_+r
F=[];ms=[]
KAB=range(6,10)          # Stationen ohne Deckel: Fahrgastraum
for s in range(NS-1):
    for r in range(NR_-1):
        F.append((idx(s,r),idx(s,r+1),idx(s+1,r+1),idx(s+1,r)));ms.append("Gitter" if r>=5 and s in KAB else "Kupfer" if s in(6,7,8) and 0<r<5 else "Lack")   # Gitter = fällt nach dem Ausschneiden weg, Kupfer = Platzhalter für die Tür
c0=len(V);V.append((0,.16,2.27));F.append((*[idx(0,r) for r in range(NR_)],c0));F+=[(idx(s,0),idx(s+1,0),c0+2+s+1,c0+2+s) for s in range(NS-1)];ms+=["Lack"]+["Schwarz"]*(NS-1)
c1=len(V);V.append((0,R[0][1][-1],-2.24));F.append((*[idx(NS-1,r) for r in range(NR_-1,-1,-1)],c1));ms.append("Schwarz")
V+=[(0,R[0][1][s],ZS[s]-(.02 if s==0 else 0)) for s in range(NS)]
K=objekt("Karosserie",V,F,ms);nachaussen(K);spiegel(K)
# Kanten: Bug- und Heckabschluss etwas schärfer, Schulterlinie als Falz
bm=bmesh.new();bm.from_mesh(K.data);cl=bm.edges.layers.float.get("crease_edge") or bm.edges.layers.float.new("crease_edge")
gl=lambda a,b:abs(a-b)<.004
for e in bm.edges:
    p,q=[(abs(v.co.x),v.co.z,-v.co.y) for v in e.verts]
    if p[2]<-2.2 and q[2]<-2.2:e[cl]=.75
    elif p[2]>2.26 and q[2]>2.26:e[cl]=.3
    for s in range(3,NS-1):
        for r,k in((4,.45),(1,.5),(0,.9)):
            A=(R[r][0][s],R[r][1][s],ZS[s]);C=(R[r][0][s+1],R[r][1][s+1],ZS[s+1])
            if all(gl(p[i],A[i]) and gl(q[i],C[i]) or gl(p[i],C[i]) and gl(q[i],A[i]) for i in range(3)):e[cl]=k
bm.to_mesh(K.data);bm.free();subd(K,2)
# Radläufe ausschneiden
ZF,ZR,RR=1.2,-1.45,.365
def zyl(n,x0,x1,y,z,r,m,seg=40,r2=None):
    r2=r if r2 is None else r2;V=[];F=[]
    for i in range(seg):
        a=i/seg*2*math.pi;V+=[(x0,y+math.cos(a)*r,z+math.sin(a)*r),(x1,y+math.cos(a)*r2,z+math.sin(a)*r2)]
    for i in range(seg):j=(i+1)%seg;F.append((2*i,2*j,2*j+1,2*i+1))
    F+=[tuple(2*i for i in range(seg)),tuple(2*i+1 for i in range(seg-1,-1,-1))];o=objekt(n,V,F,m);nachaussen(o);return o
for z in(ZF,ZR):
    for s in(1,-1):
        c=zyl("c",s*.60,s*1.3,RR+.01,z,.412,"Schwarz",44);m=K.modifiers.new("b","BOOLEAN");m.object=c;m.operation='DIFFERENCE';m.solver='EXACT';anwenden(K);bpy.data.objects.remove(c)
bm=bmesh.new();bm.from_mesh(K.data);gi=[k for k,q in enumerate(K.data.materials) if q.name=="Gitter"][0];bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==gi],context='FACES');bm.to_mesh(K.data);bm.free()
scharf(K,34)
def baum(*O):
    V=[];F=[]
    for o in O:
        n=len(V);V+=[o.matrix_world@v.co for v in o.data.vertices];F+=[[n+i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(V,F)
# ---------- Kabine ----------
GZ=[1.10,.74,.36,-.05,-.45,-.86,-1.26,-1.66]
GR=[([.68,.815,.845,.85,.835,.78,.66,.50],[.735,.735,.735,.742,.765,.83,.87,.88]),
 ([.56,.735,.785,.79,.76,.68,.54,.38],[.785,.895,.985,1.02,1.02,.995,.955,.92]),
 ([.40,.55,.615,.625,.595,.51,.38,.26],[.805,.985,1.125,1.175,1.16,1.095,1.01,.935]),
 ([0]*8,[.82,1.03,1.175,1.222,1.208,1.135,1.035,.945])]
V=[(GR[r][0][s],GR[r][1][s],GZ[s]) for s in range(8) for r in range(4)];F=[];ms=[]
for s in range(7):
    for r in range(3):
        F.append((s*4+r,s*4+r+1,s*4+5+r,s*4+4+r));ms.append("Glas" if r==2 and s<2 or r==1 and s==0 else "Chrom" if r<2 and s in(1,2,3) and not(r==1 and s==0) else "Lack")   # Chrom = Platzhalter Seitenscheibe
D=objekt("Dach",V,F,ms);nachaussen(D);spiegel(D);subd(D,2);scharf(D,40)
# ---------- Aufgesetzte Flächen: 2D-Streifen auf die Karosserie projiziert ----------
BV=baum(K,D)
RICHT={"v":(Vector((0,-6,0)),Vector((0,1,0)),lambda a,b:(a,b,0)),"h":(Vector((0,6,0)),Vector((0,-1,0)),lambda a,b:(a,b,0)),"s":(Vector((6,0,0)),Vector((-1,0,0)),lambda a,b:(0,b,a)),"o":(Vector((0,0,6)),Vector((0,0,-1)),lambda a,b:(a,0,b))}
def auf(P,n):  # Linie auf n Punkte verteilen
    P=[np.array(p,float) for p in P];L=[0]
    for a,b in zip(P,P[1:]):L.append(L[-1]+np.linalg.norm(b-a))
    return [P[min(max(np.searchsorted(L,t*L[-1]+1e-9)-1,0),len(P)-2)]*(1-u)+P[min(max(np.searchsorted(L,t*L[-1]+1e-9)-1,0),len(P)-2)+1]*u for t in np.linspace(0,1,n) for k in [min(max(np.searchsorted(L,t*L[-1]+1e-9)-1,0),len(P)-2)] for u in [(t*L[-1]-L[k])/max(1e-9,L[k+1]-L[k])]]
def flick(n,A,C,m,achse,nx=8,ny=2,off=.006,tn="body",bv=None,beide=1,rand=.012):
    A=auf(A,nx+1);C=auf(C,nx+1);O,d,f=RICHT[achse];V=[];letzt=None
    for j in range(ny+1):
        for i in range(nx+1):
            q=A[i]*(1-j/ny)+C[i]*j/ny;h,no,_,_=(bv or BV).ray_cast(B(f(q[0],q[1]))+O,d)
            if h is None:h=letzt or B(f(q[0],q[1]))
            letzt=h;w=h-d*off;V.append((w.x,w.z,-w.y))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    # Rand nach innen ziehen, damit nichts schwebt
    if rand:
        ring=[i for i in range(nx+1)]+[(j+1)*(nx+1)-1 for j in range(1,ny+1)]+[ny*(nx+1)+i for i in range(nx-1,-1,-1)]+[j*(nx+1) for j in range(ny-1,0,-1)];n0=len(V)
        for i in ring:w=B(V[i])+d*(off+rand);V.append((w.x,w.z,-w.y))
        F+=[(ring[i],ring[(i+1)%len(ring)],n0+(i+1)%len(ring),n0+i) for i in range(len(ring))]
    out=[]
    for s in((1,-1) if beide else (1,)):
        o=objekt(n,[(s*x,y,z) for x,y,z in V],F,m);nr=o.data.polygons[0].normal
        if nr.dot(Vector((s*d.x,d.y,d.z)) if achse=="s" else d)>0:
            for p in o.data.polygons:p.flip()
        scharf(o,40);out.append(teil(tn,o))
    return out
def kasten(n,x,y,z,a,b,c,m,tn="body",rx=0,ry=0,rz=0,fase=.0,beide=0,top=1):
    for s in((1,-1) if beide else (1,)):
        V=[(i*a/2*(top if j>0 else 1),j*b/2,k*c/2) for i in(-1,1) for j in(-1,1) for k in(-1,1)];r=lambda v:(Vector(v)@Vector((0,0,0)),0)
        from mathutils import Matrix
        M=Matrix.Rotation(ry*s,3,'Y')@Matrix.Rotation(rx,3,'X')@Matrix.Rotation(rz*s,3,'Z');V=[tuple(M@Vector(v)+Vector((x*s,y,z))) for v in V]
        o=objekt(n,V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False);nachaussen(o)
        if fase:
            q=o.modifiers.new("f","BEVEL");q.width=fase;q.segments=2;anwenden(o);scharf(o,40)
        teil(tn,o)
def rohr(n,P,r,m,tn="body",seg=6,beide=1,flach=1):
    for s in((1,-1) if beide else (1,)):
        V=[];F=[];Q=[Vector((s*p[0],p[1],p[2])) for p in P]
        for i,p in enumerate(Q):
            t=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized();u=t.cross(Vector((0,1,0)));u=u.normalized() if u.length>.01 else Vector((1,0,0));w=t.cross(u)
            for k in range(seg):a=k/seg*2*math.pi;V.append(tuple(p+u*math.cos(a)*r+w*math.sin(a)*r*flach))
        for i in range(len(Q)-1):
            for k in range(seg):l=(k+1)%seg;F.append((i*seg+k,i*seg+l,(i+1)*seg+l,(i+1)*seg+k))
        F+=[tuple(range(seg)),tuple((len(Q)-1)*seg+k for k in range(seg-1,-1,-1))];o=objekt(n,V,F,m);nachaussen(o);scharf(o,50);teil(tn,o)
# Front: schräge Lichtklingen (drei je Seite), große seitliche Einlässe, flacher Mittelschlitz
flick("Einlass",[(.40,.20),(.70,.19),(.86,.24)],[(.46,.36),(.70,.40),(.86,.43)],"Schwarz","v",10,3)
for i in range(4):y=.225+i*.04;flick("Lamelle",[(.44+i*.012,y),(.80,y+.015)],[(.44+i*.012,y+.011),(.80,y+.026)],"Gitter","v",7,1,.016)
flick("Mund",[(0,.205),(.34,.205)],[(0,.30),(.30,.30)],"Schwarz","v",6,2)
for i in range(3):flick("MundL",[(0,.225+i*.026),(.31-i*.01,.225+i*.026)],[(0,.232+i*.026),(.31-i*.01,.232+i*.026)],"Gitter","v",5,1,.014)
flick("Klinge",[(.36,.185),(.42,.345),(.60,.418),(.86,.455)],[(.385,.185),(.445,.335),(.61,.403),(.86,.438)],"Kupfer","v",16,1,.02)
flick("Scheinwerfer",[(.40,.452),(.64,.478),(.88,.535)],[(.38,.492),(.60,.540),(.80,.618)],"Schwarz","v",10,3,.006)
for i in range(3):x=.445+i*.118;y=.462+i*.019;flick("Licht",[(x,y),(x+.085,y+.013)],[(x-.022,y+.036),(x+.063,y+.053)],"Licht_vorn","v",3,1,.016)
# Haube: zwei Luftauslässe und Mittelgrat in Kupfer
flick("Auslass",[(.20,1.52),(.46,1.50)],[(.26,1.28),(.50,1.24)],"Schwarz","o",5,2)
for i in range(4):flick("AuslassL",[(.215+i*.013,1.485-i*.058),(.468+i*.01,1.465-i*.058)],[(.22+i*.013,1.465-i*.058),(.47+i*.01,1.445-i*.058)],"Gitter","o",4,1,.018)
flick("Maske",[(0,.436),(.41,.446)],[(0,.462),(.39,.484)],"Schwarz","v",6,1,.006)
flick("Grat",[(0,2.18),(0,1.7),(0,1.12)],[(.010,2.18),(.016,1.7),(.022,1.12)],"Kupfer","o",10,1,.01)
# Splitter
o=[(0,2.33),(.5,2.32),(.80,2.22),(.96,2.0),(1.0,1.70)];V=[];F=[]
for x,z in o:V+=[(x,.125,z),(x,.095,z),(x*.8,.125,z-.35),(x*.8,.095,z-.35)]
for i in range(len(o)-1):a=i*4;F+=[(a,a+1,a+5,a+4),(a+2,a,a+4,a+6),(a+1,a+3,a+7,a+5)]
p=objekt("Splitter",V,F,"Carbon");nachaussen(p);spiegel(p);nachaussen(p);scharf(p,40);teil("body",p)
flick("SplitterK",[(.0,.13),(.6,.13),(.86,.135)],[(.0,.145),(.6,.145),(.86,.15)],"Kupfer","v",10,1,.03)
# Seite: hoher Einlass vor dem Hinterrad mit Kupferklinge, Schweller
flick("Seite",[(-.56,.30),(-.80,.31),(-.98,.40)],[(-.50,.72),(-.72,.745),(-.90,.74)],"Schwarz","s",6,6)
for i in range(5):y=.36+i*.075;flick("SeiteL",[(-.60,y),(-.90,y+.02)],[(-.60,y+.010),(-.90,y+.03)],"Gitter","s",4,1,.016)
flick("SeiteK",[(-.515,.24),(-.53,.5),(-.475,.74)],[(-.555,.24),(-.572,.5),(-.51,.74)],"Kupfer","s",12,1,.024)
flick("Vorn",[(.80,.30),(.74,.46)],[(.755,.30),(.70,.46)],"Schwarz","s",4,1,.008)
rohr("Schweller",[(.90,.125,.78),(1.0,.12,.55),(1.02,.12,0),(1.03,.12,-.6),(1.0,.13,-.95)],.055,"Carbon",flach=.32,seg=8)
rohr("SchwellerK",[(1.045,.128,.45),(1.068,.128,0),(1.075,.128,-.6)],.007,"Kupfer")
# Radlaufkanten
for z in(ZF,ZR):
    P=[]
    for i in range(25):
        a=math.radians(-64+i*128/24);y=RR+.01+math.cos(a)*.424;zz=z+math.sin(a)*.424;h=BV.ray_cast(B((0,y,zz))+Vector((6,0,0)),Vector((-1,0,0)))[0]
        if h:P.append((h.x+.001,y-math.cos(a)*.008,zz-math.sin(a)*.008))
    rohr("Radlauf",P,.013,"Carbon",seg=6)
# Heck: dunkle Fläche, durchgehendes Lichtband mit Zacken, vier Rohre in der Mitte, Diffusor
flick("HeckP",[(0,.50),(.5,.51),(.80,.56)],[(0,.80),(.5,.795),(.76,.77)],"Schwarz","h",10,4,.004)
flick("Band",[(0,.700),(.42,.700),(.755,.728)],[(0,.722),(.42,.722),(.74,.750)],"Licht_hinten","h",12,1,.018)
for i in range(3):x=.50+i*.085;flick("Zacke",[(x,.60+i*.012),(x+.028,.60+i*.012)],[(x+.045,.692+i*.010),(x+.073,.692+i*.010)],"Licht_hinten","h",1,2,.018)
for i in range(4):flick("HeckL",[(0,.53+i*.036),(.44,.53+i*.036)],[(0,.538+i*.036),(.44,.538+i*.036)],"Gitter","h",5,1,.014)
def ring(n,x,y,z,r0,r1,l,m,tn="body",seg=20):
    V=[];F=[]
    for i in range(seg):
        a=i/seg*2*math.pi;c,s=math.cos(a),math.sin(a);V+=[(x+c*r1,y+s*r1,z),(x+c*r0,y+s*r0,z),(x+c*r1,y+s*r1,z+l),(x+c*r0,y+s*r0,z+l*.9)]
    for i in range(seg):a=i*4;b=((i+1)%seg)*4;F+=[(a,b,b+1,a+1),(a+2,b+2,b,a),(a+1,b+1,b+3,a+3)]
    o=objekt(n,V,F,m);nachaussen(o);scharf(o,40);teil(tn,o)
    o=objekt(n+"L",[(x+math.cos(i/seg*6.2832)*r0,y+math.sin(i/seg*6.2832)*r0,z+l*.6) for i in range(seg)],[tuple(range(seg-1,-1,-1))],"Schwarz",False);teil(tn,o)
for x in(.075,-.075,.235,-.235):ring("Rohr",x,.44,-2.36,.050,.066,.22,"Kupfer")
kasten("RohrT",0,.44,-2.22,.66,.18,.14,"Carbon",fase=.03)
V=[(-.80,.33,-2.20),(.80,.33,-2.20),(-.80,.14,-1.80),(.80,.14,-1.80),(-.72,.40,-2.28),(.72,.40,-2.28)];o=objekt("Diffusor",V,[(0,2,3,1),(4,0,1,5)],"Carbon",False);teil("body",o)
for i in range(7):x=(i-3)*.22;P=[(.135,-1.78),(.150,-2.30),(.37,-2.27),(.17,-1.82)];o=objekt("Finne",[(x+q,y,z) for q in(-.007,.007) for y,z in P],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],"Carbon",False);nachaussen(o);teil("body",o)
# Dachstreben: frei stehende Klingen von der Dachkante zu den Hinterradschultern
for s in(1,-1):
    P=[(.585,1.135,-.42,.055),(.63,1.085,-.75,.075),(.685,1.02,-1.1,.09),(.735,.96,-1.45,.085),(.76,.915,-1.80,.045)];V=[];F=[]
    for x,y,z,h in P:V+=[(s*(x-.012),y+.012,z),(s*(x+.014),y,z),(s*(x+.030),y-h,z),(s*(x+.0),y-h,z)]
    for i in range(len(P)-1):
        for k in range(4):F.append((i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k))
    F+=[(0,1,2,3),(16,17,18,19)];o=objekt("Strebe",V,F,"Lack");nachaussen(o);m=o.modifiers.new("s","SUBSURF");m.levels=m.render_levels=1;m.subdivision_type='SIMPLE';anwenden(o);scharf(o,45);teil("body",o)
# Motorhaube hinten: Lamellen, Lufthutze auf dem Dach
flick("Motor",[(0,-.98),(.34,-.98)],[(0,-1.60),(.24,-1.60)],"Schwarz","o",6,6,.004)
for i in range(6):z=-1.02-i*.098;w=.335-i*.016;h=BV.ray_cast(B((0,0,z))+Vector((0,0,6)),Vector((0,0,-1)))[0].z;kasten("Lamelle",0,h+.022,z,w*2,.012,.085,"Lack",rx=-.10)
flick("MotorK",[(.345,-.95),(.25,-1.62)],[(.365,-.95),(.268,-1.62)],"Kupfer","o",8,1,.012)
V=[];F=[];P=[(-.16,.13,.030),(-.32,.13,.036),(-.62,.11,.032),(-.95,.06,.004)]
for z,w,h in P:
    y=BV.ray_cast(B((0,0,z))+Vector((0,0,6)),Vector((0,0,-1)))[0].z;V+=[(-w,y-.03,z),(-w*.82,y+h,z),(w*.82,y+h,z),(w,y-.03,z)]
for i in range(3):F+=[(i*4+k,i*4+k+1,i*4+5+k,i*4+4+k) for k in range(3)]
o=objekt("Hutze",V,F,"Carbon");nachaussen(o);scharf(o,40);teil("body",o);o=objekt("HutzeV",[(v[0]*.94,v[1]-.004,v[2]-.02) for v in V[:4]],[(3,2,1,0)],"Schwarz",False);teil("body",o)
# Säulen: Windschutzscheibe und hintere Seitenfenster
def dachlinie(r,a,b,n=14):
    P=[];g=GR[r];Z=GZ
    for t in np.linspace(a,b,n):
        k=min(int(t),6);u=t-k;q=Vector((g[0][k]*(1-u)+g[0][k+1]*u,g[1][k]*(1-u)+g[1][k+1]*u,Z[k]*(1-u)+Z[k+1]*u));h=BVD.find_nearest(B(q))[0];P.append((h.x,h.z,-h.y))
    return P
BVD=baum(D);
P1=dachlinie(1,0,1,2);P2=dachlinie(2,1,4.1,14);a,b=Vector(P1[0]),Vector(P2[0]);W=[]
for i in range(7):h=BVD.find_nearest(B(a.lerp(b,i/7)))[0];W.append((h.x,h.z,-h.y))
rohr("ASaeule",W+P2,.024,"Lack",flach=.8,seg=8)
# ---------- Tür und Seitenscheibe abtrennen ----------
def trenne(o,m,neu,name):
    i=[k for k,s in enumerate(o.data.materials) if s.name==m]
    if not i:return None
    me=o.data.copy();n=bpy.data.objects.new(name,me);SC.collection.objects.link(n)
    for ob,raus in((o,True),(n,False)):
        bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if (f.material_index==i[0])==raus],context='FACES');bm.to_mesh(ob.data);bm.free()
    n.data.materials[i[0]]=MATS[neu];return n
tuer=trenne(K,"Kupfer","Lack","Tuer");fens=trenne(D,"Chrom","Glas","Fenster")
def seiten(o,name):
    out=[]
    for s,k in((1,"L"),(-1,"R")):
        n=o.copy();n.data=o.data.copy();SC.collection.objects.link(n);bm=bmesh.new();bm.from_mesh(n.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().x*s<0],context='FACES');bm.to_mesh(n.data);bm.free();out.append((n,k))
    bpy.data.objects.remove(o);return out
for n,k in seiten(tuer,"Tuer"):teil("Tuer_"+k,n)
for n,k in seiten(fens,"Fenster"):teil("Tuer_"+k,n)
teil("body",K);teil("body",D)
# Türfugen als dunkle Linien, Griff, Spiegel
for P in([(.72,.17),(.735,.5),(.72,.78)],[(-.10-.40,.17),(-.485,.5),(-.44,.79)]):flick("Fuge",P,[(z-.012,y) for z,y in P],"Schwarz","s",12,1,.0035,rand=.004)
flick("Fuge",[(.72,.175),(-.5,.175)],[(.72,.185),(-.5,.185)],"Schwarz","s",12,1,.0035,rand=.004)
for s,k in((1,"L"),(-1,"R")):
    kasten("Griff",s*.918,.625,-.33,.03,.018,.17,"Kupfer","Tuer_"+k,fase=.006)
    rohr("SpArm",[(s*.85,.785,.60),(s*.92,.825,.585),(s*.98,.838,.58)],.012,"Carbon","Tuer_"+k,beide=0)
    V=[];F=[]
    for z,w,h in((.655,.05,.03),(.60,.095,.052),(.545,.105,.058),(.535,.095,.05)):V+=[(s*1.01-w,.848-h,z),(s*1.01-w,.848+h,z),(s*1.01+w,.848+h*.8,z),(s*1.01+w,.848-h*.7,z)]
    for i in range(3):
        for q in range(4):F.append((i*4+q,i*4+(q+1)%4,i*4+4+(q+1)%4,i*4+4+q))
    F+=[(0,1,2,3),(12,13,14,15)];o=objekt("Spiegel",V,F,["Lack"]*13+["Chrom"]);nachaussen(o);scharf(o,50);teil("Tuer_"+k,o)
# ---------- Heckflügel ----------
V=[];F=[];prof=[(.13,.0),(.06,.022),(-.05,.020),(-.13,.006),(-.05,.002),(.06,-.004)]
XX=[-.86,-.6,-.3,0,.3,.6,.86]
for x in XX:
    q=1-.10*(abs(x)/.86)**2;V+=[(x,1.045+y-.02*(abs(x)/.86)**2,-2.0+z*q-.06*(abs(x)/.86)) for z,y in prof]
for i in range(len(XX)-1):
    for k in range(6):F.append((i*6+k,i*6+(k+1)%6,i*6+6+(k+1)%6,i*6+6+k))
F+=[tuple(range(6)),tuple(range(36,42))];o=objekt("Fluegel",V,F,"Carbon");nachaussen(o);scharf(o,35);teil("Heckfluegel",o)
kasten("FluegelK",0,1.052,-2.135,1.5,.008,.012,"Kupfer","Heckfluegel");kasten("FluegelE",.865,1.02,-2.07,.014,.11,.27,"Carbon","Heckfluegel",beide=1)
for x in(.42,-.42):kasten("FluegelS",x,.95,-1.97,.022,.19,.10,"Carbon","Heckfluegel",rx=.18)
# ---------- Räder: zehn Doppelspeichen, Zentralverschluss in Kupfer, gelochte Scheibe ----------
def rad(n,b,s):
    seg=36;P=[(-b,.262),(-b,.330),(-b*.86,.356),(-b*.5,RR),(b*.5,RR),(b*.86,.356),(b,.330),(b,.262)];V=[];F=[];ms=[]
    for i in range(seg):
        a=i/seg*2*math.pi
        for x,r in P:V.append((x*s,math.cos(a)*r,math.sin(a)*r))
    for i in range(seg):
        for k in range(7):F.append((i*8+k,i*8+k+1,((i+1)%seg)*8+k+1,((i+1)%seg)*8+k))
    o=objekt("Reifen",V,F,"Reifen");nachaussen(o);scharf(o,38);teil(n,o)
    V=[];F=[];ms=[];P=[(b*.98,.266),(b*1.0,.276),(b*.90,.250),(-b*.8,.236)]
    for i in range(seg):
        a=i/seg*2*math.pi
        for x,r in P:V.append((x*s,math.cos(a)*r,math.sin(a)*r))
    for i in range(seg):
        for k in range(3):F.append((i*4+k,i*4+k+1,((i+1)%seg)*4+k+1,((i+1)%seg)*4+k));ms.append("Kupfer" if k==0 else "Felge")
    o=objekt("Felge",V,F,ms);scharf(o,38)
    # Innenfläche zeigt zur Achse
    bm=bmesh.new();bm.from_mesh(o.data)
    for f in bm.faces:
        c=f.calc_center_median();q=Vector((0,-c.y,-c.z))+Vector((s*.35 if abs(c.x)>b*.85 else 0,0,0))
        f.normal_update()
        if f.normal.dot(q)<0:f.normal_flip()
    bm.to_mesh(o.data);bm.free();teil(n,o)
    V=[];F=[];ms=[]
    for i in range(10):
        a0=i/10*2*math.pi
        for d in(-1,1):
            c=len(V)
            for r,w,x in((.050,.020,.62),(.15,.012,.80),(.252,.013,.93)):
                a=a0+d*(.05+.11*(r-.05)/.2)+.35*(r-.05)
                for q,xx in((-w,x-.03),(0,x+.06),(w,x-.03)):V.append((s*b*xx,math.cos(a)*r-math.sin(a)*q,math.sin(a)*r+math.cos(a)*q))
            for k in range(2):
                for h in range(2):F.append((c+k*3+h,c+k*3+h+1,c+k*3+4+h,c+k*3+3+h));ms.append("Chrom" if False else "Felge")
    o=objekt("Speichen",V,F,ms,False)
    for p in o.data.polygons:
        if p.normal.x*s<0:p.flip()
    teil(n,o)
    for x0,x1,r,m,g in((.55,.86,.055,"Felge",20),(.86,1.0,.032,"Kupfer",6),(.05,.18,.205,"Scheibe",28),(.10,.34,.10,"Felge",16)):o=zyl("Nabe",s*b*x0,s*b*x1,0,0,r,m,g,r*.92);scharf(o,40);teil(n,o)
PV={}
for n,s,x,z,b in(("Rad_VL",1,.862,ZF,.125),("Rad_VR",-1,.862,ZF,.125),("Rad_HL",1,.868,ZR,.155),("Rad_HR",-1,.868,ZR,.155)):
    rad(n,b,s);PV[n]=(s*x,RR,z)
    for o in T[n]:o.location=B(PV[n])
PV["Tuer_L"]=(.90,.5,.70);PV["Tuer_R"]=(-.90,.5,.70);PV["Heckfluegel"]=(0,.98,-1.95)
bpy.context.view_layer.update()
# Radkästen innen dunkel
for z in(ZF,ZR):
    for s in(1,-1):
        V=[];F=[];n=20
        for i in range(n+1):a=math.radians(-100+i*200/n);c,q=math.cos(a)*.411,math.sin(a)*.411;V+=[(s*.99,RR+.01+c,z+q),(s*.60,RR+.01+c,z+q)]
        F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]+[tuple(2*i+1 for i in range(n+1))];o=objekt("Kasten",V,F,"Schwarz",False);
        for p in o.data.polygons:
            c=o.matrix_world@p.center;w=B((s*.8,RR,z))-c
            if len(p.vertices)>4:w=Vector((s,0,0))
            if p.normal.dot(w)<0:p.flip()
        teil("body",o)
# ---------- Ausgabe fürs Spiel ----------
srgb=lambda c:[round(255*(v*12.92 if v<=.0031308 else 1.055*v**(1/2.4)-.055)) for v in c]
def aus(objs,glas,piv):
    ix={};P=[];N=[];C=[];I=[]
    for o in objs:
        me=o.data;me.calc_loop_triangles();M=o.matrix_world;Q=M.to_3x3()
        for t in me.loop_triangles:
            mn=me.materials[t.material_index].name
            if (mn=="Glas")!=glas:continue
            f=[255]*3 if mn in("Lack","Glas") else srgb(MATS[mn]["f"]) ;tri=[]
            for vi,li in zip(t.vertices,t.loops):
                p=M@me.vertices[vi].co;n=(Q@me.corner_normals[li].vector).normalized();a=(round((p.x-piv[0])*8000),round((p.z-piv[1])*8000),round((-p.y-piv[2])*8000));b=(round(n.x*127),round(n.z*127),round(-n.y*127));k=(a,b,mn)
                if k not in ix:ix[k]=len(P);P.append(a);N.append(b);C.append((*f,NR.get(mn,0)))
                tri.append(ix[k])
            if len(set(tri))==3:I+=tri
    if not I:return None
    n=len(P);b=np.array(P,"<i2").tobytes()+np.array(N,"i1").tobytes()+np.array(C,"u1").tobytes();b+=b"\0"*(len(b)%2)+np.array(I,"<u2").tobytes();return{"n":n,"i":len(I),"p":None if piv==(0,0,0) else [list(piv),[1,0,0,0,1,0,0,0,1]],"d":base64.b64encode(b).decode()}
parts={}
for n,O in T.items():
    for g in(False,True):
        d=aus(O,g,PV.get(n,(0,0,0)))
        if d:parts[n+("_glas" if g else "")]=d
json.dump(parts,open(HIER+"/obsidian.json","w"),separators=(",",":"));print({k:(v["n"],v["i"]//3) for k,v in parts.items()},sum(v["i"]//3 for v in parts.values()))
bpy.ops.wm.save_as_mainfile(filepath=HIER+"/obsidian.blend",compress=True)
bpy.ops.export_scene.gltf(filepath=HIER+"/obsidian.glb",export_format='GLB')
if "bild" in sys.argv:
    SC.render.engine='CYCLES';SC.cycles.device='CPU';SC.cycles.samples=28;SC.cycles.use_denoising=True;SC.render.resolution_x,SC.render.resolution_y=960,540;SC.cycles.max_bounces=5
    w=bpy.data.worlds.new("w");SC.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(.45,.5,.58,1);w.node_tree.nodes["Background"].inputs[1].default_value=.55
    objekt("Boden",[(-30,0,-30),(-30,0,30),(30,0,30),(30,0,-30)],[(0,1,2,3)],"Scheibe",False);MATS["Scheibe"].node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value=.3
    for p,e,gr in(((3,5,4),700,4),((-5,4,-2),500,3),((0,6,-5),600,5),((5,2,-3),250,2)):
        l=bpy.data.lights.new("l","AREA");l.energy=e;l.size=gr;o=bpy.data.objects.new("l",l);SC.collection.objects.link(o);o.location=B(p);o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat('-Z','Y').to_euler()
    cam=bpy.data.cameras.new("c");co=bpy.data.objects.new("c",cam);SC.collection.objects.link(co);SC.camera=co;cam.lens=52
    for n,p,z in(("vorn",(3.4,1.05,5.6),(0,.50,.1)),("hinten",(3.9,1.5,-5.4),(0,.52,-.1))):
        co.location=B(p);co.rotation_euler=(B(z)-co.location).to_track_quat('-Z','Y').to_euler();SC.render.filepath=f"/tmp/ob_{n}.png";bpy.ops.render.render(write_still=True)
