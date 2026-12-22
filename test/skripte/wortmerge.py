# zeigt je Konflikt Basis->HEAD und Basis->Zweig als Wortunterschiede; verbindet automatisch auf Token-Ebene
import subprocess,sys,re,difflib
f,base,a,b=sys.argv[1:5]
g=lambda r:subprocess.run(['git','show',f'{r}:{f}'],capture_output=True,text=True).stdout
tok=lambda s:re.findall(r'\w+|\s+|[^\w\s]',s)
B,A,C=map(tok,(g(base),g(a),g(b)))
def ops(X,Y):return [o for o in difflib.SequenceMatcher(None,X,Y,autojunk=False).get_opcodes() if o[0]!='equal']
import tempfile,os
# git merge-file mit einem Token je Zeile
d=tempfile.mkdtemp();enc=lambda t:'\n'.join(x.replace('\\','\\\\').replace('\n','\\n') for x in t)+'\n'
for n,t in(('a',A),('o',B),('b',C)):open(f'{d}/{n}','w').write(enc(t))
r=subprocess.run(['git','merge-file','-p','--diff3','a','o','b'],cwd=d,capture_output=True,text=True)
out=r.stdout;print(f,'Token-Konflikte',r.returncode)
if r.returncode:
    dec=lambda s:''.join(re.sub(r'\\(n|\\)',lambda m:'\n' if m[1]=='n' else '\\',l) for l in s.split('\n'))
    for m in re.finditer(r'<<<<<<< a\n(.*?)\|\|\|\|\|\|\| o\n(.*?)=======\n(.*?)>>>>>>> b\n',out,re.S):print('--A:',dec(m[1])[:400],'\n--O:',dec(m[2])[:400],'\n--B:',dec(m[3])[:400])
else:
    lines=out.split('\n')[:-1];open(f,'w').write(''.join(re.sub(r'\\(n|\\)',lambda m:'\n' if m[1]=='n' else '\\',l) for l in lines))
