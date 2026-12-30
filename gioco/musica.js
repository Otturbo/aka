// Musica dal dispositivo del giocatore. I brani restano nel suo browser: il sito non li contiene e non li manda agli altri.
import { esc, mem } from './comune.js';
const suono = new Audio(); let brani = [], ora = -1, url = '';
suono.volume = mem.get('aka-volume') ?? .5;
const magazzino = (modo, f) => new Promise((ok, no) => { const r = indexedDB.open('aka-musica', 1); r.onupgradeneeded = () => r.result.createObjectStore('brani', { autoIncrement: true }); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('brani', modo), q = f(t.objectStore('brani')); t.oncomplete = () => ok(q?.result); t.onerror = () => no(t.error); }; });
export async function apriMusica() { try { brani = await magazzino('readonly', s => s.getAll()); } catch { brani = []; } }
export function suona(i = Math.floor(Math.random() * brani.length)) { if (!brani.length) return; ora = (i + brani.length) % brani.length; URL.revokeObjectURL(url); suono.src = url = URL.createObjectURL(brani[ora]); return suono.play().catch(() => {}); }
suono.addEventListener('ended', () => suona(ora + 1));
export const partita = () => { if (brani.length && mem.get('aka-suona') !== false && suono.paused) suona(); };
export async function comandoMusica(c, file) {
  if (c === 'aggiungi') { const v = [...file].filter(f => f.type.startsWith('audio/')); await magazzino('readwrite', s => { v.forEach(f => s.add(f)); }); const primo = brani.length; brani.push(...v); if (v.length) { mem.set('aka-suona', true); suona(primo); } }
  else if (c === 'togli') { suono.pause(); brani = []; ora = -1; await magazzino('readwrite', s => s.clear()); }
  else if (c === 'pausa') { mem.set('aka-suona', suono.paused); if (suono.paused) ora < 0 ? suona() : suono.play(); else suono.pause(); }
  else if (c === 'dopo') suona(ora + 1);
}
export const volume = v => { suono.volume = v; mem.set('aka-volume', v); };
export const foglioMusica = () => `<p>Scegli i brani dal telefono o dal computer. Restano in questo browser e li senti solo tu.</p><label class="bt oro">Aggiungi brani<input type="file" accept="audio/*" multiple data-brani class="nv"></label>`
  + (brani.length ? `<p>${ora >= 0 ? `<b>${esc(brani[ora].name.replace(/\.\w+$/, ''))}</b>` : `${brani.length} brani`}</p><button class="bt" data-musica="pausa">${suono.paused ? 'Suona' : 'Pausa'}</button><button class="bt" data-musica="dopo">Brano dopo</button><p><label>Volume <input type="range" min="0" max="1" step=".05" value="${suono.volume}" data-volume></label></p><button class="bt piano" data-musica="togli">Togli i brani</button>` : '');
