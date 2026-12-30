// Stato e piccoli attrezzi usati da tutte le schermate.
import * as M from './motore.js';
import { ICONE } from './icone.js';

export const T = { S: null, db: null, io: '', rete: null, ui: { foglio: null, vista: null, colpi: 0, eventi: 0, prova: 0, prima: null } };
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const mem = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* memoria bloccata: si gioca lo stesso */ } } };
export const ic = (n, cl = '') => ICONE[n] ? `<svg class="ic ${cl}" viewBox="0 0 100 100" aria-hidden="true"><path fill-rule="evenodd" d="${ICONE[n]}"/></svg>` : '';
export const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const icCat = c => ic(slug(c || ''));

export const A = o => `data-a="${esc(JSON.stringify(o))}"`;              // azione di gioco
export const F = (...f) => `data-f="${esc(JSON.stringify(f))}"`;         // apre un foglio
export const G = n => `data-g="${esc(n)}"`;                              // nome con cui la guida dell'avventura indica un elemento
export const Z = (...z) => `data-z="${esc(JSON.stringify(z))}"`;         // pressione prolungata: ingrandisce la carta
export const lib = n => `<button class="libro" data-libro="${n}" aria-label="Apri il manuale">${ic('dx-lettura')}</button>`;
export const io = () => T.S.giocatori[T.io];
export const visto = () => T.S.giocatori[T.ui.vista] || io();
export const abil = n => T.db.trova('Abilità', n);
export const ambN = n => T.db.amb(n)?.Nome || n;
export const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- carte in grande, con la grafica dei componenti ---------- */

// Se l'immagine manca resta il testo alternativo, che porta tutti i dati della carta.
export const foto = (cartella, nome, alt = nome) => `<img src="img/${cartella}/${slug(nome)}.webp" alt="${esc(alt)}" draggable="false">`;
const pos = (x, y, w, h, dentro, cl = '') => `<span class="${cl}" style="left:${x / 7.44}%;top:${y / 10.39}%;width:${w / 7.44}%;height:${h / 10.39}%">${dentro}</span>`;
export const giro = v => `style="transform:rotate(${-60 * (v - 1)}deg)"`;

export function carta(tipo, x) {
  const p = T.S && visto();
  if (tipo === 'topic') {
    const t = typeof x === 'object' ? x : [...p.guizzo, ...p.repertorio].find(k => k?.id === x); if (!t) return '';
    const box = [[68, 293], [37, 531], [68, 769]];
    return `<div class="cartona topic">${foto('retri', 'topic', 'Carta Topic')}${pos(37, 48, 300, 40, esc(t.nome), 'sotto')}${pos(37, 86, 440, 130, esc(t.titolo || t.nome), 'nome')}${pos(352, 46, 136, 36, t.codice, 'codice')}${pos(502, 60, 217, 130, t.noz, 'noz')}${t.con.slice(0, 3).map((c, i) => pos(box[i][0] + 16, box[i][1] + 38, 606, 176, esc(c), 'con')).join('')}</div>`;
  }
  if (tipo === 'ricetta') {
    const t = [...p.guizzo, ...p.repertorio].find(k => k?.id === x); if (!t?.ricetta) return '';
    const fatti = p.lavoro?.oggetto === t.nome ? p.lavoro.ing : [];
    return `<div class="cartona topic">${foto('retri', 'ricetta', 'Ricetta')}${pos(40, 196, 520, 60, esc(t.nome), 'nome')}${pos(572, 206, 126, 36, t.codice, 'codice')}${t.ricetta.map((g, i) => { const X = i % 2 * 348, Y = (i >> 1) * 256; return pos(46 + X, 296 + Y, 208, 208, ic('fam-' + slug(g.fam)), 'fam') + (g.polo ? pos(278 + X, (g.polo === 'AK' ? 294 : 366) + Y, 64, 64, ic('polo-' + slug(g.polo)), 'polo ' + g.polo) : '') + pos(278 + X, 441 + Y, 64, 64, fatti[i]?.fatto ? '<i class="cubo"></i>' : '') + pos(36 + X, 490 + Y, 230, 30, g.fam, 'sotto'); }).join('')}${pos(40, 826, 660, 50, esc(T.db.trova('Oggetti', t.nome)?.Banco || ''), 'nome')}</div>`;
  }
  if (tipo === 'oggetti') {
    const o = Object.values(p?.equip || {}).find(k => k.nome === x);
    return `<div class="cartona">${foto('oggetti', x, testoCarta('Oggetti', x))}${o ? o.essenze.map((e, i) => pos(56 + i * 153, 262, 92, 92, ic('ess-' + slug(e)), 'ess')).join('') + Array.from({ length: o.cariche }, (_, i) => pos(690, 66 + i * 200, 46, 46, '<i class="cubo"></i>')).join('') : ''}</div>`;
  }
  if (tipo === 'entita') {
    const e = p?.entita.find(k => k.nome === x);
    return `<div class="coppia"><div class="cartona">${foto('entita', x)}</div><div class="cartona">${foto('comportamento', x, testoCarta('Entità', x))}${e?.riga ? `<span class="riga-on ${e.ostile ? 'ko' : ''}" style="top:${15.5 + 20.2 * (e.riga - 1)}%"></span>` : ''}</div></div>`;
  }
  if (tipo === 'aspirazioni') return `<div class="due"><div class="cartona larga">${foto('aspirazioni', x, testoCarta('Aspirazioni', x))}</div><div class="cartona larga">${foto('premi', x, '')}</div></div>`;
  if (tipo === 'condizioni') { const c = p.condizioni.find(k => k.nome === x); return `<div class="token grande" ${giro(c?.v || 1)}>${foto('condizioni', x, testoCarta('Condizioni', x))}</div>`; }
  if (tipo === 'risorse') { const r = p.risorse.find(k => k.codice === x); return `<div class="token grande" ${giro(r?.n || 1)}>${foto('risorse', x, r?.nome || x)}</div>`; }
  if (tipo === 'ambienti') return `<div class="cartona distesa">${foto('ambienti', x)}</div>`;
  if (tipo === 'ciclo' || tipo === 'edifici') return `<div class="cartona">${foto(tipo, x)}</div>`;
  return `<div class="cartona">${foto(tipo, x, testoCarta({ abilita: 'Abilità', mosse: 'Mosse' }[tipo], x))}</div>`;
}
const testoCarta = (scheda, nome) => { const r = T.db.trova(scheda, nome); return r ? Object.entries(r).filter(([k, v]) => v && k[0] !== '_').map(([k, v]) => `${k}: ${v}`).join('. ') : nome; };
export { M };
