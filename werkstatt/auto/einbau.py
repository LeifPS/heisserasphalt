# obsidian.json (aus obsidian.py) -> public/js/obsidian-data.js. Innenraum und Lenkrad kommen vom Petrol R16
import json,os
H=os.path.dirname(os.path.abspath(__file__));o=json.load(open(H+'/obsidian.json'));t={"Lenkung_VL":[.862,.365,1.2],"Lenkung_VR":[-.862,.365,1.2],"Aufhaengung_HL":[.868,.365,-1.45],"Aufhaengung_HR":[-.868,.365,-1.45]}
open(H+'/../../public/js/obsidian-data.js','w').write("// Automatisch erzeugt mit werkstatt/auto/einbau.py aus dem Blender-Modell. Nicht von Hand ändern.\nimport {CAR_DATA} from './cars-data.js';\nconst h=CAR_DATA.hyper;CAR_DATA.obsidian={pts:{...h.pts,..."+json.dumps(t)+"},parts:{innen:h.parts.innen,Lenkrad:h.parts.Lenkrad,..."+json.dumps(o,separators=(',',':'))+"}};\n")
