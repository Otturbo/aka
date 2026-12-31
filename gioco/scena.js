// Tutto quello che si muove: dadi, turno delle Entità, carte che volano, onde sotto il dito.
import { T, $, esc, ic, icCat, calmo, carta, foto, visto, slug, M } from './comune.js';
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

/* ---------- gesti: un'animazione per ogni azione, sopra il tavolo ancora com'era ---------- */

const centro = sel => { const r = (typeof sel === 'string' ? document.querySelector(sel) : sel)?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight * .4 }; };
const in_ = (p, extra = '') => `style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px;${extra}"`;
const SUOLA = '<path d="M20 4C30 3 35 14 33 27C32 36 29 41 28 47H13C12 40 7 34 6 24C5 12 11 5 20 4Z"/><path d="M13 52H28C30 62 28 72 20 73C13 73 11 62 13 52Z"/>';
// Quello che un codice indica: un volto, un token o un simbolo.
export const soggetto = (cod, da) => cod[0] === 'E' ? ritratto(da) : cod[0] === 'S' ? foto('condizioni', da, '') : cod[0] === 'R' ? foto('risorse', cod, '') : ic({ L: 'bioma', A: 'dx-banco-da-lavoro', O: 'ostacolo', C: 'dx-comunita', K: 'dx-lettura' }[cod[0]] || 'dx-abilita');
export const nuvola = dentro => `<span class="nuvola"><svg viewBox="0 0 200 140" aria-hidden="true"><path d="M52 118C22 122 6 100 18 80C2 62 16 36 42 40C48 12 88 4 106 24C130 4 168 14 168 44C196 48 200 84 176 94C178 118 148 130 128 116C108 134 70 134 52 118Z"/></svg><span>${dentro}</span></span>`;
const GESTI = {
  // I passi scendono uno dopo l'altro da dove sei a dove vai, e ognuno lascia la sua orma.
  passi(e) {
    const punto = x => centro(x === 'mappa' ? '.mappa' : 'vis'.includes(x) ? '.zona.' + x : `[data-g="casa-${CSS.escape(x)}"]`), a = punto(e.da), b = punto(e.a);
    const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(4, Math.min(9, Math.round(d / 34))), ang = Math.atan2(b.y - a.y, b.x - a.x), curva = Math.min(46, d * .22);
    const orme = Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, l = i % 2 ? 9 : -9, h = Math.sin(t * Math.PI) * curva; return `<i class="passo" ${in_({ x: a.x + (b.x - a.x) * t - Math.sin(ang) * l, y: a.y + (b.y - a.y) * t + Math.cos(ang) * l - h }, `--a:${(ang * 57.3 + 90 + (.5 - t) * 40 * (b.x >= a.x ? -1 : 1)).toFixed(0)}deg;--v:${i % 2 ? 1 : -1};--d:${i * 115}ms`)}><svg class="orma" viewBox="0 0 40 76">${SUOLA}</svg><svg class="piede" viewBox="0 0 40 76">${SUOLA}</svg></i>`; }).join('');
    return [`<div class="gesto ${e.polo}">${orme}${e.dove ? `<b class="arrivo" style="--d:${n * 115}ms">${esc(e.dove)}</b>` : ''}</div>`, n * 115 + (e.dove ? 1250 : 650)];
  },
  // Dalla pedina salgono le bolle e si apre la nuvola con ciò a cui si pensa.
  pensiero(e) {
    const p = visto(), da = centro('.pedine i'), a = centro('.arena'), chi = M.codiciAttivi(T.db, p).find(c => c.codice === e.codice)?.da || e.codice;
    return [`<div class="gesto">${[.18, .42, .66].map((t, i) => `<i class="bolla" ${in_({ x: da.x + (a.x - da.x) * t, y: da.y + (a.y + 40 - da.y) * t }, `--g:${12 + i * 9}px;--d:${i * 150}ms`)}></i>`).join('')}<div class="pensa" ${in_(a)}>${nuvola(soggetto(e.codice, chi))}<b>${esc(chi)}</b></div></div>`, 1500];
  },
  aura(e) {
    const sotto = centro('.pedine i'), chi = e.nome ? [document.querySelector(`[data-e="${CSS.escape(e.nome)}"] .busto`)] : [...document.querySelectorAll('.ent .busto')];
    return [`<div class="gesto ${e.polo}">${[0, 1, 2].map(i => `<i class="cerchio" ${in_(sotto, `--d:${i * 170}ms`)}></i>`).join('')}${chi.filter(Boolean).map(x => `<i class="cerchio ${e.verso < 0 ? 'dentro' : ''}" ${in_(centro(x), '--d:380ms')}></i>`).join('')}</div>`, 900];
  },
  // La frase parte da te, l'Entità risponde e le Nozioni volano nel Guizzo.
  parla(e) {
    const el = document.querySelector(`[data-e="${CSS.escape(e.nome || '')}"] .busto`), lui = centro(el), g = [...document.querySelectorAll('.guizzo .topic')].map(centro), dove = g.length ? g : [centro('.guizzo')], aka = e.polo === 'AKA', quante = aka ? g.length * e.n : e.n;
    anima(el, e.polo === 'KA' ? [0, -6, 6, -5, 4, 0].map(x => ({ translate: `${x}px 0` })) : [{ scale: 1 }, { scale: 1.14 }, { scale: .98 }, { scale: 1.08 }, { scale: 1 }], { duration: 620, delay: 260 });
    return [`<div class="gesto ${e.polo}">${aka ? `<i class="raggi" ${in_(lui)}></i>` : ''}<span class="fumetto" ${in_({ x: Math.min(innerWidth - 60, lui.x + 58), y: lui.y - 46 })}>${ic(e.polo === 'KA' ? 'dx-ostile' : aka ? 'incasso' : 'dx-neutra')}</span>${Array.from({ length: Math.min(6, quante) }, (_, i) => { const a = dove[i % dove.length]; return `<i class="scintilla" ${in_(lui, `--x:${(a.x - lui.x).toFixed(0)}px;--y:${(a.y - lui.y).toFixed(0)}px;--d:${420 + i * 130}ms`)}>${ic('nozione')}</i>`; }).join('')}</div>`, 1250 + Math.min(6, quante) * 130];
  },
  cura(e) {
    const a = centro(`[data-k="c${CSS.escape(e.nome)}"]`);
    return [`<div class="gesto">${Array.from({ length: 10 }, (_, i) => `<i class="foglia" ${in_(a, `--r:${i * 36}deg;--d:${i % 3 * 60}ms`)}></i>`).join('')}<i class="cerchio" ${in_(a, '--d:0ms')}></i></div>`, 850];
  },
  // Gli ingredienti lavorati si stringono al centro, uno per colpo.
  banco(e) {
    const a = centro('.arena');
    return [`<div class="gesto"><div class="morsa" ${in_(a)}>${Array.from({ length: e.tot }, (_, i) => `<span class="${e.fam[i] ? 'ok' : ''}">${e.fam[i] ? ic('fam-' + slug(e.fam[i])) : ''}</span>`).join('')}</div>${Array.from({ length: 14 }, (_, i) => `<i class="favilla" ${in_(a, `--r:${i * 25.7}deg;--d:${380 + i % 4 * 40}ms`)}></i>`).join('')}</div>`, 1200];
  },
  scambio(e) {
    const da = centro(e.codice ? `[data-k="r${CSS.escape(e.codice)}"]` : '.guizzo'), a = centro('.casa');
    return [`<div class="gesto">${Array.from({ length: Math.min(4, e.n) }, (_, i) => `<i class="scintilla" ${in_(da, `--x:${(a.x - da.x).toFixed(0)}px;--y:${(a.y - da.y).toFixed(0)}px;--d:${i * 130}ms`)}>${e.codice ? foto('risorse', e.codice, '') : ic(e.icona)}</i>`).join('')}<i class="cerchio" ${in_(a, '--d:700ms')}></i></div>`, 1250];
  },
};

// Fa vedere gli eventi uno alla volta sul tavolo com'era prima dell'azione. Un tocco passa al successivo.
export async function recita(eventi) {
  const box = $('#scena');
  try { for (const e of eventi) {
    const el = document.querySelector(`[data-e="${CSS.escape(e.nome || '')}"]`), en = document.querySelector('.energia'); let h = '', ms = 1500;
    if (e.t === 'e20' || e.t === 'dado') { h = `<div class="lancio-e">${dado(e.facce, e.n, e.di ? 'oro grande' : 'gira oro grande')}<div class="dopo"><small>${esc(e.titolo)}</small><p>${esc(e.testo)}</p>${T.ui.vista ? '' : '<button class="bt oro">Continua</button>'}</div></div>`; ms = T.ui.vista ? 2000 + e.testo.length * 40 : 0; }
    else if (e.t === 'ent') {
      anima(el, [{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.08)' }, { transform: 'rotate(4deg) scale(1.1)' }, { transform: 'rotate(-3deg) scale(1.08)' }, { transform: 'none' }], { duration: DURATA, iterations: 1 });
      h = `<div class="mossa-e ${e.ostile ? 'ostile' : ''}"><div class="busto">${ritratto(e.nome)}</div><b>${esc(e.nome)}</b>${dado(e.facce, e.n, `gira ${e.ostile ? 'nero' : 'avorio'}`)}<p class="dopo">${icCat(e.cat)}${esc(e.testo)}</p></div>`; ms = 1800 + e.testo.length * 40;
    } else if (e.t === 'entra') { h = `<div class="mossa-e entra"><div class="busto">${ritratto(e.nome)}</div><b>${esc(e.nome)}</b><p>entra nella tua area</p></div>`; ms = 1000; }
    else if (e.t === 'via') { anima(el, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-60px) scale(.6)' }], { duration: 500, fill: 'forwards' }); h = `<div class="mossa-e"><b>${esc(e.nome)}</b><p>${ic('fuga')} lascia l'area${e.perche ? '. ' + esc(e.perche[0].toUpperCase() + e.perche.slice(1)) : ''}</p></div>`; ms = 1000; }
    else if (e.t === 'danno') { anima($('.tavolo'), [0, -8, 7, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 350 }); anima(en, [{ filter: 'brightness(2) saturate(0)' }, { filter: 'none' }], { duration: 500 }); h = `<div class="botta">−${e.n}</div>`; ms = 650; }
    else if (e.t === 'para') { h = `<div class="mossa-e entra"><div class="cartona piccola">${foto('mosse', e.mossa)}</div><b>${esc(e.mossa)}</b><p>ferma ${e.n} ${e.n === 1 ? 'danno' : 'danni'}</p></div>`; ms = 1100; }
    else if (e.t === 'risorsa') { h = `<div class="mossa-e entra"><div class="token grande">${foto('risorse', e.codice, e.nome)}</div><b>+${e.n} ${esc(e.nome)}</b></div>`; ms = 1100; }
    else if (e.t === 'riposo') { h = `<div class="notte"><i class="luna"></i>${Array.from({ length: 14 }, (_, i) => `<i class="stella" style="left:${(i * 37) % 100}%;top:${(i * 53) % 90}%;--d:${i % 5 * 180}ms"></i>`).join('')}<p>${esc(e.testo)}</p></div>`; ms = 1900; }
    else if (GESTI[e.t]) { if (calmo()) continue; [h, ms] = GESTI[e.t](e); }
    box.className = GESTI[e.t] ? 'leggera' : ''; box.innerHTML = h; rotola(box); if (e.t === 'risorsa') setTimeout(() => vola(box.querySelector('.token'), '.ris'), 650); await (ms ? pausa(ms) : letto());
  } } finally { box.innerHTML = box.className = ''; } // vuota e senza classi, altrimenti resta sopra il tavolo e ferma i tocchi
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
// Il giogo della bilancia scende dal lato del dado più grande.
export const pende = p => (p.ka - p.ak) * 4.5;
// Numeri che salgono quando Energeni, Extra, Fatica o Nozioni cambiano.
export function differenze() {
  const p = visto(), noz = [...p.guizzo, ...p.repertorio].reduce((s, t) => s + (t?.noz || 0), 0), ora = { id: p.id, fase: p.fase, energeni: p.energeni, extra: p.extra, fatica: p.fatica, noz, ak: p.ak, ka: p.ka }, prima = T.ui.prima; T.ui.prima = ora;
  if (prima?.id !== p.id) return;
  if (ora.energeni < prima.energeni) T.ui.zitto = false; // speso un Energeno: a fine turno si torna a chiedere
  if (prima.fase === 'inizio' && ora.fase === 'azione') T.ui.cambio = true;
  if (calmo()) return;
  const g = document.querySelector('.tavolo .giogo'); if (g && (ora.ak !== prima.ak || ora.ka !== prima.ka)) { const x = pende(prima), y = pende(ora); g.animate([x, y + (y - x) * .5, y - (y - x) * .25, y].map(v => ({ '--inclina': v + 'deg' })), { duration: 1100, easing: 'ease-in-out' }); }
  for (const [k, sel, nome, cl] of [['energeni', '.energia', 'Energeni', 'en'], ['extra', '.fila.ex', 'Extra', 'ex'], ['fatica', '.energia', 'Fatica', 'fa'], ['noz', '[data-g="guizzo"]', 'Nozioni', 'no']]) {
    const d = ora[k] - prima[k], r = d && document.querySelector(sel)?.getBoundingClientRect(); if (!r) continue;
    const s = document.createElement('span'); s.className = 'sale ' + cl; s.textContent = `${d > 0 ? '+' : '−'}${Math.abs(d)} ${nome}`; Object.assign(s.style, { left: r.left + r.width / 2 + 'px', top: r.top + (cl === 'fa' ? 22 : 0) + 'px' }); document.body.append(s); setTimeout(() => s.remove(), 1300);
  }
}
// Il colpo si vede quando si chiude la scheda dei Colpi, così non svela il risultato.
export function colpito(nome, danni) {
  const el = document.querySelector(`[data-e="${CSS.escape(nome)}"] .busto`); if (!el || calmo() || !danni) return; const a = centro(el), s = document.createElement('div'); s.className = 'gesto KA sopra';
  s.innerHTML = `<svg class="taglio" viewBox="0 0 100 100" ${in_(a)}><path d="M8 84Q44 52 92 10Q58 58 8 84Z"/></svg><b class="urto" ${in_({ x: a.x, y: a.y - 40 })}>−${danni}</b>`; document.body.append(s); setTimeout(() => s.remove(), 900);
  anima(el, [0, 12, -9, 6, -3, 0].map(x => ({ translate: `${x}px 0`, filter: x > 9 ? 'brightness(2)' : 'none' })), { duration: 420 });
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
