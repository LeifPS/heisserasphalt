import json
p='/home/claude/heisserasphalt/public/js/neugeo.js';s=open(p).read()
k=json.load(open('/tmp/kf.json'))
i=s.index('// Küsten als Abstandsfelder') if 'const NK=' not in s else s.index('const NK=');j=s.index('export const kuesteNeu=')
def rle(b):
    # Lauflängen: gleiche Bytes zusammenfassen (lange Strecken -127/127)
    import base64
    d=base64.b64decode(b);o=bytearray();i=0
    while i<len(d):
        n=1
        while i+n<len(d) and d[i+n]==d[i] and n<255:n+=1
        if d[i] in(127,129):o+=bytes([d[i],n])
        else:
            n=1;o.append(d[i])
        i+=n
    return base64.b64encode(bytes(o)).decode()
neu="""// Küsten als Abstandsfelder (40 m, je Schritt 4 m, negativ = Land), erzeugt mit werkstatt/kueste (Buchten, Fjorde, Inseln; Straßen und Orte halten Abstand)
const feld=(x0,z0,nx,nz,t)=>{const m=40,s=atob(t),A=new Int8Array(nx*nz);for(let i=0,o=0;i<s.length;i++){const b=s.charCodeAt(i),v=b<<24>>24;if(v==127||v==-127){const n=s.charCodeAt(++i);A.fill(v,o,o+n);o+=n}else A[o++]=v}
  const x1=x0+(nx-1)*m,z1=z0+(nz-1)*m;
  return(x,z)=>{const X=Math.max(0,Math.min(nx-1.001,(x-x0)/m)),Y=Math.max(0,Math.min(nz-1.001,(z-z0)/m)),i=X|0,j=Y|0,a=X-i,b=Y-j,k=j*nx+i,h=((A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+nx]*(1-a)+A[k+nx+1]*a)*b)*4;return h+Math.max(0,Math.abs(x-Math.max(x0,Math.min(x1,x))),Math.abs(z-Math.max(z0,Math.min(z1,z))))}};
"""
neu+=''.join(f"const {n}=feld({a[0]},{a[1]},{a[2]},{a[3]},'{rle(a[4])}');\n" for n,a in k.items())
neu+="const rau=(x,z)=>9*Math.sin(x*.0213+z*.0171)+7*Math.sin(x*.031-z*.037)+5*Math.sin(x*.07+z*.061);\n"
s=s[:i]+neu+s[j:];open(p,'w').write(s);print(len(neu))
