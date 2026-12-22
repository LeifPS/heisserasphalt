# Wandelt die Blender-GLBs in kompakte Teile um (Karosserie, Innenraum, Türen, Räder ...), eingebettet in public/js/cars-data.js
import json,struct,base64,sys,numpy as np
SRC=sys.argv[1]; OUT=sys.argv[2]
CARS={"sport":"Sportwagen.glb","keil":"Sportwagen_2_Keil.glb","hyper":"Sportwagen_3_Hypercar.glb"}
# Material-Nummern siehe engine.js
MAT={"Lack":2,"Schwarz":0,"Reifen":0,"Felge":3,"Metall":3,"Bremsscheibe":0,"Glas":6,"Innenraum":0,"Sitze":0,"Licht_vorn":7,"Licht_hinten":8,"Akzent":0,"Bremssattel":0,"Blinker":0,"Anzeige":4,"Kennzeichen":0}
PIV=["Tuer_L","Tuer_R","Rad_VL","Rad_VR","Rad_HL","Rad_HR","Lenkrad","Klappscheinwerfer_L","Klappscheinwerfer_R","Heckfluegel"]
INNER={"Innenraum","Sitze","Motor","Lenkstange","Radhaeuser","Bremssattel_VL","Bremssattel_VR","Bremssattel_HL","Bremssattel_HR"}
def q2m(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
out={}
for key,fn in CARS.items():
    d=open(f"{SRC}/{fn}","rb").read(); L=struct.unpack("<I",d[12:16])[0]; j=json.loads(d[20:20+L]); B=d[28+L:]
    def acc(i):
        a=j["accessors"][i]; v=j["bufferViews"][a["bufferView"]]; o=v.get("byteOffset",0)+a.get("byteOffset",0)
        t={5126:"<f4",5123:"<u2",5125:"<u4",5121:"u1"}[a["componentType"]]; n={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}[a["type"]]
        return np.frombuffer(B,t,a["count"]*n,o).reshape(-1,n)
    N=j["nodes"]; par={}
    for i,n in enumerate(N):
        for c in n.get("children",[]): par[c]=i
    def world(i):
        n=N[i]; M=np.eye(4); M[:3,:3]=q2m(n.get("rotation",[0,0,0,1]))*np.array(n.get("scale",[1,1,1])); M[:3,3]=n.get("translation",[0,0,0])
        return world(par[i])@M if i in par else M
    parts={}; piv={}; pts={}
    for i,n in enumerate(N):
        if "mesh" not in n:
            pts[n["name"]]=[round(float(v),3) for v in world(i)[:3,3]]; continue
        k=i; host=None
        while k is not None:
            if N[k]["name"] in PIV: host=k; break
            k=par.get(k)
        W=world(i); name=N[host]["name"] if host is not None else ("innen" if n["name"] in INNER else "body")
        if host is not None:
            H=world(host); piv[name]=[[round(float(v),4) for v in H[:3,3]],[round(float(v),5) for v in H[:3,:3].T.reshape(-1)]]; W=np.linalg.inv(H)@W
        for pr in j["meshes"][n["mesh"]]["primitives"]:
            m=j["materials"][pr["material"]]; mn=m["name"].replace("SW_","").split(".")[0]; pb=m["pbrMetallicRoughness"]; c=np.array(pb.get("baseColorFactor",[1,1,1,1])[:3])
            if mn=="Anzeige": c=np.array(m.get("emissiveFactor",c))
            srgb=np.clip(np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,1e-6),1/2.4)-.055),0,1)
            if mn=="Lack": srgb=np.ones(3)
            P=acc(pr["attributes"]["POSITION"])@W[:3,:3].T+W[:3,3]; Q=acc(pr["attributes"]["NORMAL"])@W[:3,:3].T; I=acc(pr["indices"]).reshape(-1).astype(int)
            pn=name+("_glas" if mn=="Glas" else ""); g=parts.setdefault(pn,[[],[],[],[],0])
            if mn=="Glas" and host is not None: piv[pn]=piv[name]
            g[0].append(P);g[1].append(Q);g[2].append(np.tile(np.r_[np.round(srgb*255),MAT[mn]],(len(P),1)));g[3].append(I+g[4]);g[4]+=len(P)
    o={"pts":pts,"parts":{}}
    for pn,g in parts.items():
        P=np.vstack(g[0]);Q=np.vstack(g[1]);Q/=np.linalg.norm(Q,axis=1,keepdims=True)+1e-9;C=np.vstack(g[2]);I=np.concatenate(g[3])
        b=np.round(P*8000).astype("<i2").tobytes()+np.round(Q*127).astype("i1").tobytes()+C.astype("u1").tobytes(); b+=b"\0"*(len(b)%2)+I.astype("<u2").tobytes()
        o["parts"][pn]={"n":len(P),"i":len(I),"p":piv.get(pn),"d":base64.b64encode(b).decode()}
    out[key]=o; print(key,{k:(v["n"],v["i"]//3) for k,v in o["parts"].items()},pts)
open(OUT,"w").write("// Automatisch erzeugt mit tools/glb2js.py aus den drei Blender-Autos. Nicht von Hand ändern.\nexport const CAR_DATA="+json.dumps(out,separators=(",",":"))+";\n")
