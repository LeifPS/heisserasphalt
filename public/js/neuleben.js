// Haken für alles, was sich im neuen Land bewegt oder angeboten wird
// LEBEN: {x,z,r,schritt?(dt),zeichne?(E,dt)} läuft nur, wenn der Spieler näher als r ist · ANGEBOTE: Funktionen, die null oder ein Angebot {t,f} liefern
import {passt} from './kinder.js';
import {G,hyp} from './state.js';
export const LEBEN=[],ANGEBOTE=[],IMMER=[];                       // IMMER: Funktionen (dt), jeden Schritt
const da=l=>hyp(l.x-G.me.x,l.z-G.me.z)<l.r;
export function neuLebenSchritt(dt){for(const f of IMMER)f(dt);for(const l of LEBEN)if(l.schritt&&(l.immer?.()||da(l)))l.schritt(dt)}
export function neuLebenZeichne(E,dt){for(const l of LEBEN)if(l.zeichne&&(l.immer?.()||da(l)))l.zeichne(E,dt)}
export function neuAngebot(){for(const f of ANGEBOTE){const a=f();if(a&&passt(a))return a}return null}
