// Il manuale dell'app: legge manuale.md, con indice, parole chiave e ricerca.
import { esc, ic, slug } from './comune.js';
let voci = [];
export function caricaManuale(md) {
  voci = md.split(/^## /m).slice(1).map(b => { const [testa, ...r] = b.split('\n'), [id, titolo] = testa.split(' · '), par = r.find(l => l.startsWith('Parole:')) || ''; return { id: id.trim(), titolo, parole: par.slice(7).split(',').map(x => x.trim()).filter(Boolean), righe: r.filter(l => l.trim() && l !== par) }; });
  return voci;
}
const riga = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/:([a-z0-9-]+):/g, (_, n) => ic(n)).replace(/\[\[(.+?)\]\]/g, (_, id) => { const v = voci.find(x => x.id === id); return `<button class="rimando" data-libro="${id}">${v?.titolo || id}</button>`; });
function corpo(v) {
  let h = '', lista = '';
  for (const r of v.righe) { const t = r.startsWith('- ') ? 'ul' : /^\d\. /.test(r) ? 'ol' : ''; if (t !== lista) { h += (lista && `</${lista}>`) + (t && `<${t}>`); lista = t; } h += t ? `<li>${riga(r.replace(/^(- |\d\. )/, ''))}</li>` : `<p>${riga(r)}</p>`; }
  return h + (lista && `</${lista}>`);
}
const piatto = s => slug(s).replace(/-/g, ' ');
export function cerca(q) {
  const k = piatto(q); if (!k) return voci;
  const punti = v => (piatto(v.titolo).includes(k) ? 4 : 0) + (v.parole.some(p => piatto(p).includes(k)) ? 2 : 0) + (piatto(v.righe.join(' ')).includes(k) ? 1 : 0);
  return voci.map(v => [punti(v), v]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
export const elenco = q => cerca(q).map(v => `<button class="voce-man" data-libro="${v.id}"><b>${v.titolo}</b><small>${esc(v.parole.join(', '))}</small></button>`).join('') || '<p>Nessuna voce. Prova con una parola più corta.</p>';
export function pagina(id) {
  const i = voci.findIndex(v => v.id === id), v = voci[i];
  if (!v) return `<label class="nv" for="cerca">Cerca nel manuale</label><input id="cerca" type="search" placeholder="Cerca, per esempio Colmare" autocomplete="off"><div id="esiti-man">${elenco('')}</div><h3>Parole chiave</h3><div class="parole">${voci.flatMap(v => v.parole.map(p => [p, v.id])).sort((a, b) => a[0].localeCompare(b[0], 'it')).map(([p, x]) => `<button data-libro="${x}">${esc(p)}</button>`).join('')}</div>`;
  return `<button class="bt piano" data-libro="indice">Indice</button>${corpo(v)}<div class="parole">${v.parole.map(p => `<span>${esc(p)}</span>`).join('')}</div><p class="fogli">${voci[i - 1] ? `<button class="bt piano" data-libro="${voci[i - 1].id}">← ${voci[i - 1].titolo}</button>` : ''}${voci[i + 1] ? `<button class="bt piano" data-libro="${voci[i + 1].id}">${voci[i + 1].titolo} →</button>` : ''}</p>`;
}
export const titolo = id => voci.find(v => v.id === id)?.titolo || 'Manuale';
