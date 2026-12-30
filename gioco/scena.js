// Tutto quello che si muove: dadi, turno delle Entità, carte che volano, onde sotto il dito.
import { T, $, esc, ic, icCat, calmo, carta, foto, visto } from './comune.js';
import { ritratto } from './disegni.js';
import { disegnaFoglio, scorri } from './tavolo.js';

const FORME = {
  4: ['50,6 97,90 3,90', 'M50 6L50 60L97 90M50 60L3 90', 68], 6: ['12,12 88,12 88,88 12,88', '', 52], 8: ['50,3 95,50 50,97 5,50', 'M5 50L95 50', 50],
  10: ['50,3 96,40 80,88 20,88 4,40', 'M50 3L74 56L50 70L26 56ZM74 56L96 40M26 56L4 40M50 70V88', 48], 12: ['50,3 90,18 97,58 72,95 28,95 3,58 10,18', 'M50 22L77 42L67 74H33L23 42ZM50 22V3M77 42L93 32M67 74L74 95M33 74L26 95M23 42L7 32', 53],
  20: ['50,3 92,27 92,73 50,97 8,73 8,27', 'M50 22L78 68H22ZM50 22V3M50 22L92 27M50 22L8 27M78 68L92 73M78 68L50 97L22 68L8 73M78 68L92 27M22 68L8 27', 56],
};
export const dado = (facce, n, cl = '') => { const [p, l, y] = FORME[facce]; return `<span class="dado ${cl}" data-facce="${facce}" data-n="${n}"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${p}"/><path d="${l}"/><text x="50" y="${y}">${n}</text></svg><span class="nv">D${facce}: ${n}</span></span>`; };
const DURATA = 620;
// I numeri scorrono mentre il dado rotola, poi si ferma su quello vero.
export function rotola(dove) {
  if (calmo()) return;
  for (const d of dove.querySelectorAll('.dado.gira')) {
    const t = d.querySelector('text'), f = +d.dataset.facce, fine = performance.now() + DURATA - 90;
    const scorri = setInterval(() => { if (performance.now() > fine) { clearInterval(scorri); t.textContent = d.dataset.n; } else t.textContent = 1 + Math.floor(Math.random() * f); }, 55);
  }
}

let salta = null;
const pausa = ms => new Promise(ok => { const fine = () => { clearTimeout(t); salta = null; ok(); }, t = setTimeout(fine, calmo() ? Math.min(ms, 900) : ms); salta = fine; });
const anima = (el, k, o) => calmo() ? null : el?.animate(k, o);

// Un testo da leggere aspetta il tocco su «Continua», che vale solo quando il dado si è fermato.
const letto = async () => { await new Promise(ok => setTimeout(ok, calmo() ? 0 : DURATA)); await new Promise(ok => { salta = () => { salta = null; ok(); }; }); };

// Fa vedere gli eventi uno alla volta sul tavolo com'era prima dell'azione. Un tocco passa al successivo.
export async function recita(eventi) {
  const box = $('#scena');
  for (const e of eventi) {
    const el = document.querySelector(`[data-e="${CSS.escape(e.nome || '')}"]`), en = document.querySelector('.energia'); let h = '', ms = 1500;
    if (e.t === 'e20' || e.t === 'dado') { h = `<div class="lancio-e">${dado(e.facce, e.n, 'gira oro grande')}<div class="dopo"><small>${esc(e.titolo)}</small><p>${esc(e.testo)}</p>${T.ui.vista ? '' : '<button class="bt oro">Continua</button>'}</div></div>`; ms = T.ui.vista ? 2000 + e.testo.length * 40 : 0; }
    else if (e.t === 'ent') {
      anima(el, [{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.08)' }, { transform: 'rotate(4deg) scale(1.1)' }, { transform: 'rotate(-3deg) scale(1.08)' }, { transform: 'none' }], { duration: DURATA, iterations: 1 });
      h = `<div class="mossa-e ${e.ostile ? 'ostile' : ''}"><div class="busto">${ritratto(e.nome)}</div><b>${esc(e.nome)}</b>${dado(e.facce, e.n, `gira ${e.ostile ? 'nero' : 'avorio'}`)}<p class="dopo">${icCat(e.cat)}${esc(e.testo)}</p></div>`; ms = 1800 + e.testo.length * 40;
    } else if (e.t === 'entra') { h = `<div class="mossa-e entra"><div class="busto">${ritratto(e.nome)}</div><b>${esc(e.nome)}</b><p>entra nella tua area</p></div>`; ms = 1000; }
    else if (e.t === 'via') { anima(el, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-60px) scale(.6)' }], { duration: 500, fill: 'forwards' }); h = `<div class="mossa-e"><b>${esc(e.nome)}</b><p>${ic('fuga')} lascia l'area${e.perche ? '. ' + esc(e.perche[0].toUpperCase() + e.perche.slice(1)) : ''}</p></div>`; ms = 1000; }
    else if (e.t === 'danno') { anima($('.tavolo'), [0, -8, 7, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 350 }); anima(en, [{ filter: 'brightness(2) saturate(0)' }, { filter: 'none' }], { duration: 500 }); h = `<div class="botta">−${e.n}</div>`; ms = 650; }
    else if (e.t === 'risorsa') { h = `<div class="mossa-e entra"><div class="token grande">${foto('risorse', e.codice, e.nome)}</div><b>+${e.n} ${esc(e.nome)}</b></div>`; ms = 1100; }
    else if (e.t === 'riposo') { h = `<div class="notte"><p>${ic('ric-riposo')} ${esc(e.testo)}</p></div>`; ms = 1300; }
    box.innerHTML = h; rotola(box); await (ms ? pausa(ms) : letto());
  }
  box.innerHTML = '';
}
$('#scena').addEventListener('click', () => salta?.());

/* ---------- carte che si spostano ---------- */

export const posti = () => new Map([...document.querySelectorAll('[data-k]')].map(e => [e.dataset.k, e.getBoundingClientRect()]));
// Dopo un ridisegno, ogni pezzo parte da dov'era prima e scivola al suo nuovo posto.
export function scivola(prima) {
  if (calmo() || !prima.size) return;
  for (const e of document.querySelectorAll('[data-k]')) {
    const a = prima.get(e.dataset.k), b = e.getBoundingClientRect(); if (!b.width) continue;
    if (!a) { e.animate([{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'ease-out' }); continue; }
    const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2;
    if (Math.hypot(x, y) > 5) e.animate([{ translate: `${x}px ${y}px`, scale: a.width / b.width || 1 }, { translate: '0 0', scale: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
}
export function vola(da, verso) {
  const b = verso && document.querySelector(verso)?.getBoundingClientRect(); if (calmo() || !da || !b) return;
  const a = da.getBoundingClientRect(), c = da.cloneNode(true); c.classList.add('volante'); Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(c);
  c.animate([{ transform: 'none' }, { transform: `translate(${(b.left + b.width / 2 - a.left - a.width / 2) * .4}px,${(b.top + b.height / 2 - a.top - a.height / 2) * .3 - 40}px) rotate(-8deg) scale(.7)`, offset: .45 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.16)`, opacity: .3 }], { duration: 520, easing: 'ease-in' }).finished.finally(() => c.remove());
}
// Numeri che salgono quando Energeni, Extra, Fatica o Nozioni cambiano.
export function differenze() {
  const p = visto(), noz = [...p.guizzo, ...p.repertorio].reduce((s, t) => s + (t?.noz || 0), 0), ora = { id: p.id, fase: p.fase, energeni: p.energeni, extra: p.extra, fatica: p.fatica, noz }, prima = T.ui.prima; T.ui.prima = ora;
  if (prima?.id !== p.id) return;
  if (ora.energeni < prima.energeni) T.ui.zitto = false; // speso un Energeno: a fine turno si torna a chiedere
  if (prima.fase === 'inizio' && ora.fase === 'azione') T.ui.cambio = true;
  if (calmo()) return;
  for (const [k, sel, nome, cl] of [['energeni', '.energia', 'Energeni', 'en'], ['extra', '.fila.ex', 'Extra', 'ex'], ['fatica', '.energia', 'Fatica', 'fa'], ['noz', '[data-g="guizzo"]', 'Nozioni', 'no']]) {
    const d = ora[k] - prima[k], r = d && document.querySelector(sel)?.getBoundingClientRect(); if (!r) continue;
    const s = document.createElement('span'); s.className = 'sale ' + cl; s.textContent = `${d > 0 ? '+' : '−'}${Math.abs(d)} ${nome}`; Object.assign(s.style, { left: r.left + r.width / 2 + 'px', top: r.top + (cl === 'fa' ? 22 : 0) + 'px' }); document.body.append(s); setTimeout(() => s.remove(), 1300);
  }
}
export function scuoti(sel) { document.querySelectorAll(sel).forEach(e => anima(e, [0, -7, 7, -6, 5, 0].map(x => ({ translate: `${x}px 0` })), { duration: 420 })); }

/* ---------- dito: onda al tocco, pressione prolungata per ingrandire ---------- */

let timer, lungo = false, daX = null;
const lascia = e => { clearTimeout(timer); if (e.type !== 'scroll') daX = null; $('#lente').innerHTML = ''; };
document.addEventListener('pointerdown', e => {
  lungo = false; const b = e.target.closest('button'), z = e.target.closest('[data-z]');
  if (b && !b.disabled && !calmo()) { const o = document.createElement('i'); o.className = 'onda'; o.style.left = e.clientX + 'px'; o.style.top = e.clientY + 'px'; document.body.append(o); setTimeout(() => o.remove(), 500); }
  const mano = z?.closest('.mano');
  if (mano) timer = setTimeout(() => { lungo = true; daX = e.clientX; T.ui.carta = [...mano.children].indexOf(z); T.ui.foglio = ['conscio']; disegnaFoglio(); }, 330);
  else if (z) timer = setTimeout(() => { lungo = true; $('#lente').innerHTML = carta(...JSON.parse(z.dataset.z)); }, 330);
}, true);
// Con il dito ancora giù dopo la pressione, spostarlo di lato passa alla carta accanto.
document.addEventListener('pointermove', e => { if (daX !== null && Math.abs(e.clientX - daX) > 45) { scorri(e.clientX < daX ? 1 : -1); daX = e.clientX; } }, true);
for (const t of ['pointerup', 'pointercancel', 'scroll']) document.addEventListener(t, lascia, true);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-z]')) e.preventDefault(); });
// Dopo aver ingrandito una carta, sollevare il dito non la usa.
document.addEventListener('click', e => { if (lungo) { e.stopImmediatePropagation(); e.preventDefault(); lungo = false; } }, true);
