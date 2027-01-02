// Il tavolo e i fogli che si aprono sopra. Qui si disegna soltanto: le regole stanno in motore.js.
import { T, $, esc, ic, icCat, slug, A, F, G, Z, lib, io, visto, abil, ambN, foto, giro, carta, M, calmo, mem } from './comune.js';
import { sfondo, ritratto, FORME } from './disegni.js';
import { dado, rotola, recita, posti, scivola, differenze, pende, nuvola, soggetto } from './scena.js';
import { pagina, titolo } from './manuale.js';
import { foglioMusica } from './musica.js';
import { prossimo } from './aiuto.js';

const ZONA = { v: 'Variante', i: 'Impervia', s: 'Sosta' };
const LONTANO = ['', 'contatto', 'vicina', 'lontana'];
const vita = e => (e.nero || +T.db.trova('Entità', e.nome).Dado.slice(1)) - e.danni;
const poli = i => M.POLI[i];

/* ---------- pezzi del tavolo ---------- */

// Una carta rimpicciolita: la grafica è quella vera, il nome è riscritto più grande perché si legga.
const mini = (tipo, nome, eti, attr, cl = '', extra = '') => `<button class="mini ${tipo} ${cl}" ${attr} ${Z(tipo, nome)}>${foto(tipo === 'topic' ? 'retri' : tipo, tipo === 'topic' ? 'topic' : nome, '')}<b>${esc(eti)}</b>${extra}</button>`;
const vuoto = (testo, attr = '') => `<${attr ? 'button' : 'span'} class="mini vuoto" ${attr}>${testo}</${attr ? 'button' : 'span'}>`;
const topicMini = (t, attr, cl, cod = '') => mini('topic', t.id, t.titolo || t.nome, `${attr} data-k="t${t.id}"`, cl, `<i class="noz">${ic('nozione')}${t.noz}</i>${cod && `<i class="cod">${cod}</i>`}`);
function mazzo(p, k, icona) {
  const v = p[k]; return `<button class="mini mazzo ${k} ${v.length ? '' : 'spoglio'}" ${k === 'onirux' ? F(k) : F('mazzo', k)} ${G(k)} aria-label="${k}, ${v.length} carte"><span>${ic(icona)}</span><b>${k[0].toUpperCase() + k.slice(1)}</b><i class="noz">${v.length}${k === 'onirux' && p.piano ? ' ↻' : ''}</i></button>`;
}
// Un quadrante da AK a KA con il D12 in mezzo. La luce arriva fino al dado di ogni polo, il cubo viola lo segna e il giogo pende dal lato più grande.
function bilancia(p) {
  const punto = (i, r = 1) => { const a = Math.PI * (1 - i / 8); return [90 + 72 * r * Math.cos(a), 88 - 66 * r * Math.sin(a)].map(x => +x.toFixed(1)); }, N = [0, 1, 2, 3, 4, 3, 2, 1, 0], k = 8 - p.ka;
  const F4 = ['M0-7.500L7 5.500H-7Z', 'M-5.800-5.800H5.800V5.800H-5.800Z', 'M0-8L8 0L0 8L-8 0Z', 'M0-8L7.500 1L0 8L-7.500 1Z', 'M0-9.500L9-3L5.600 8H-5.600L-9-3Z'];
  const arco = (i, j) => { const [x, y] = punto(i), [X, Y] = punto(j); return `M${x} ${y}A72 66 0 0 1 ${X} ${Y}`; };
  const gemma = N.map((d, i) => { const [x, y] = punto(i), polo = i < 4 ? 'ak' : i > 4 ? 'ka' : 'aka', qui = i === p.ak || i === k; return `<g class="gemma ${polo} ${qui ? 'qui' : (i < p.ak || i > k) ? 'accesa' : ''}" transform="translate(${x} ${y})${qui ? ' scale(1.35)' : ''}"><path d="${F4[d]}"/><text y="${d ? 2.800 : 4.300}">${poli(d).slice(1)}</text></g>`; }).join('');
  const piatto = (x, polo, i) => `<g class="piatto ${polo}" style="transform-origin:${x}px 66px"><path d="M${x} 66L${x - 13} 83M${x} 66L${x + 13} 83" stroke="#e8c98d" stroke-width="1" fill="none"/><path d="M${x - 16} 82H${x + 16}Q${x + 14} 95 ${x} 95T${x - 16} 82Z"/><text x="${x}" y="91.500">${poli(i)}</text></g>`;
  return `<svg viewBox="0 7 180 112" class="arco" aria-hidden="true"><defs><linearGradient id="bl-ak"><stop stop-color="#2b48a8"/><stop offset="1" stop-color="#7fb0ff"/></linearGradient><linearGradient id="bl-ka"><stop stop-color="#ff9a7a"/><stop offset="1" stop-color="#b3221a"/></linearGradient></defs>
  <path d="${arco(0, 8)}" class="pista"/><path d="${arco(0, 8)}" class="pista dentro"/>${p.ak ? `<path d="${arco(0, p.ak)}" class="luce" stroke="url(#bl-ak)"/>` : ''}${p.ka ? `<path d="${arco(k, 8)}" class="luce" stroke="url(#bl-ka)"/>` : ''}${gemma}
  <path d="M90 62L96 104H84ZM74 104H106L110 110H70Z" class="perno"/><g class="giogo" style="--inclina:${pende(p)}deg"><path d="M52 66Q71 58 90 62Q109 58 128 66Q109 64 90 68Q71 64 52 66Z" class="asta"/>${piatto(52, 'ak', p.ak)}${piatto(128, 'ka', p.ka)}</g><circle cx="90" cy="64" r="4.500" class="perno"/><text x="52" y="117" class="polo ak">AK</text><text x="128" y="117" class="polo ka">KA</text></svg>`;
}
function energia(p) {
  const dis = 8 - p.fatica - M.spazioEn(p), c = Array.from({ length: 8 }, (_, i) => i < p.fatica ? 'f' : i < p.fatica + p.energeni ? 'e' : i >= 8 - dis ? 'k' : '');
  const fila = (v, nome, cl = '') => `<span class="fila ${cl}"><small>${nome}</small>${v.map(x => `<i class="cr ${x}"></i>`).join('')}</span>`;
  return `<button class="energia ${p.energeni < 3 ? 'poca' : ''}" ${F('energeni')} ${G('energia')} aria-label="Energeni ${p.energeni} su ${M.spazioEn(p)}, Fatica ${p.fatica}, Extra ${p.extra}"><b>Energeni <em>${p.energeni}</em></b>${fila(c.slice(0, 4), '1ª')}${fila(c.slice(4), '2ª')}<span ${G('extra')}>${fila(Array.from({ length: 4 }, (_, i) => i < p.extra ? 'x' : p.maxExtra ? '' : 'chiuso'), 'Extra', 'ex')}</span></button>`;
}
// Che cosa farà a fine turno una Reattiva ostile.
const intento = e => { const c = M.cella(T.db, e); return c.azione.replace(/ \([A-Z]\d\d\)/, '') + (c.val && !/\d/.test(c.azione) ? ' ' + c.val : ''); };
function entita(p, e, i) {
  const r = T.db.trova('Entità', e.nome), pronta = e.dist < 3, k = (n, cl, icona, a, titolo) => `<button class="fa ${cl} ${pronta ? '' : 'no'}" ${pronta ? a : F('lontana', e.id)} ${G(`${n}-${e.nome}`)} aria-label="${titolo}">${ic(icona)}</button>`;
  return `<div class="ent ${e.ostile ? 'ostile' : ''} ${r.Unica === 'SI' ? 'unica' : ''} ${p.insegna?.id === e.id ? 'insegna' : ''} ${e.esausta ? 'esausta' : ''}" style="--c:${[1, 0, 2][i]};--s:${i ? 1 : 0};--t:${(3 - e.dist) / 2}" data-k="${e.id}" data-e="${e.nome}">
    <button class="busto" ${F('ent', e.id)} ${Z('entita', e.nome)} ${G('ent-' + e.nome)} aria-label="${e.nome}, distanza ${e.dist}${e.ostile ? ', ostile' : ''}">${e.ostile ? '' : `<i class="anello-p" style="--pz:${Math.min(1, e.paz / 11)}"></i>`}${ritratto(e.nome)}${p.insegna?.id === e.id ? `<span class="fumo">${ic('dx-lettura')}</span>` : e.fugge ? `<span class="fumo">${ic('fuga')}</span>` : ''}</button>
    <span class="paz ${e.ostile ? 'no' : e.paz < 3 ? 'poca' : ''}" title="Pazienza">${ic(e.ostile ? 'dx-ostile' : 'dx-neutra')}${e.ostile ? '' : e.paz}</span><span class="vita" title="Resistenza">${ic('danno-contundente')}${vita(e)}</span>
    <b>${e.nome}</b><span class="azioni">${k('conversa', 'parla', 'dx-topic', A({ t: 'conversa', ent: e.id }), `Conversa con ${e.nome}`)}${k('combatti', 'lotta', 'dx-mossa', F('attacco', e.id), `Combatti contro ${e.nome}`)}</span>
    ${e.pronta ? `<small class="intento">Farà: ${esc(intento(e))}</small>` : ''}${e.condizioni.length ? `<span class="tok-e">${e.condizioni.map(c => `<span class="token" ${giro(c.v)}>${foto('condizioni', c.nome)}</span>`).join('')}</span>` : ''}</div>`;
}
const miniMappa = p => { const u = M.uscite(T.db, p.amb), n = u.length; return `<button class="mappa" ${F('mappa')} ${G('mappa')} aria-label="Apri la mappa"><svg viewBox="0 0 60 60" aria-hidden="true">${u.map((x, i) => { const a = i / n * 6.283 - 1.57, X = 30 + 21 * Math.cos(a), Y = 30 + 21 * Math.sin(a); return `<path d="M30 30L${X} ${Y}" stroke="${x.ost ? '#e2675a' : '#ffe2a4'}" stroke-width="2.500"/><circle cx="${X}" cy="${Y}" r="5.500" fill="${p.luoghi.includes(x.a) ? '#ffe2a4' : '#5b4a3a'}" stroke="#1e2436"/>`; }).join('')}<circle cx="30" cy="30" r="8.500" fill="#f0a63a" stroke="#fff" stroke-width="2"/></svg><span>Mappa</span></button>`; };

/* ---------- tavolo ---------- */

const usabile = (p, n) => M.requisiti(T.db, p, n).every(x => x.ok);
let inScena = false, vecchi = [];
export async function disegna() {
  if (!T.S || inScena || T.S.attesa) return;
  const g = visto(), nuovi = g.eventi.filter(e => e.k > T.ui.eventi); T.ui.eventi = Math.max(T.ui.eventi, ...g.eventi.map(e => e.k));
  if (nuovi.length && $('.tavolo')) { inScena = true; for (const x of ['#velo', '#banner', '#anello']) $(x).hidden = true; $('#foglio').innerHTML = ''; try { await recita(nuovi); } finally { inScena = false; } return T.S && disegna(); }
  tavolo();
}
function tavolo() {
  const { S, db, ui } = T, p = visto(), mio = p.id === T.io, b = M.bioma(db, p), prima = posti(), utili = mio ? M.utili(db, p) : [];
  const scelta = mio && p.scelta?.t === 'zona' ? p.scelta : null, comp = M.compiti(db, p), resta = comp.find(c => !c.fatto), fatti = comp.filter(c => c.fatto).length;
  const compagni = Object.values(S.giocatori).filter(g => g.amb === p.amb && g.edificio === p.edificio);
  const zona = z => { const apri = scelta?.zone.includes(z), qui = !p.edificio && p.zona === z; return `<button class="zona ${z} ${qui ? 'qui' : ''} ${scelta ? apri ? 'apri' : 'spenta' : p.cambiata && !qui ? 'chiusa' : ''}" ${apri ? A({ t: 'scegli', zona: z }) : scelta ? '' : A({ t: 'vai', zona: z })} ${G('zona-' + z)} aria-label="Zona ${ZONA[z]}${qui ? ', sei qui' : ''}"><svg class="forma" viewBox="0 0 100 100">${FORME[z]}</svg><span class="pedine">${compagni.filter(g => g.zona === z).map(g => `<i data-k="p${g.id}" style="--c:${g.colore}" title="${esc(g.nome)}"></i>`).join('')}</span><small>${ZONA[z]}</small></button>`; };
  const luogo = p.edificio && !scelta ? `<div class="zone"><button class="casa" ${F('edificio')} ${G('edificio')}>${ic('dx-comunita')}<span><b>${p.edificio}</b>${esc(p.fasciaE || 'Qui puoi scambiare e donare')}</span></button><button class="bt" ${A({ t: 'vai' })}>Esci</button></div>`
    : `<div class="zone">${['v', 's', 'i'].map(zona).join('')}${M.edifici(db, p.amb).map(e => `<button class="zona casetta ${scelta || p.cambiata || p.zona !== 's' ? 'chiusa' : ''}" ${scelta ? '' : A({ t: 'vai', edificio: e.Nome })} ${G('casa-' + e.Nome)} aria-label="${e.Nome}, si entra dalla Zona di Sosta"><svg class="forma" viewBox="0 0 100 100">${FORME.e}</svg><small>${e.Nome}</small></button>`).join('')}</div>`,
    riposa = mio && !scelta && p.zona === 's' && !p.edificio && !M.esausto(p) ? `<button class="riposa" ${F('riposo')} ${G('riposa')}>${ic('ric-riposo')}Riposa</button>` : '';
  const guizzo = p.guizzo.map((c, i) => !c ? vuoto(`Guizzo ${i + 1}`, F('mazzo', 'guizzo')) : c.t === 'topic' ? topicMini(c, `${F('topic', c.id)} ${G(c.ricetta ? 'ricetta-' + c.codice : 'guizzo-' + c.codice)}`, p.incasso || p.noz ? 'brilla' : '') : mini('mosse', c.nome, c.nome, `${F('mossa', i)} data-k="m${c.id}"`)).join('');
  const slot = p.slot ? mini('abilita', p.slot, p.slot, `${F('carta', p.slot)} ${G('carta-' + p.slot)} data-k="a${p.slot}"`, `${utili.includes(p.slot) ? 'serve' : mio && usabile(p, p.slot) ? 'puoi' : ''}`) : vuoto('Slot Abilità');
  const cond = [0, 1].map(i => { const c = p.condizioni[i]; return c ? `<button class="esa" ${F('cond', c.nome)} ${Z('condizioni', c.nome)} data-k="c${c.nome}" aria-label="${c.nome} ${c.v}"><span class="token" ${giro(c.v)}>${foto('condizioni', c.nome, '')}</span><i>${c.v}</i></button>` : '<span class="esa vuota"></span>'; }).join('');
  const ris = [...p.risorse.map(r => `<button class="esa" ${F('risorsa', r.codice)} ${Z('risorse', r.codice)} data-k="r${r.codice}" aria-label="${esc(r.nome)}, ${r.n}"><span class="token" ${giro(r.n)}>${foto('risorse', r.codice, '')}</span><i>${r.n}</i></button>`), ...Array(Math.max(0, M.postiRisorse(db, p) - p.risorse.length)).fill(`<span class="esa vuota">${ic('token-risorsa')}</span>`)].join('');
  const equip = ['Attrezzo', 'Vestiario', 'Accessorio', 'Contenitore', 'Nutriente'].map(k => { const o = p.equip[k]; return o ? `<button class="ogg" ${F('oggetto', k)} ${Z('oggetti', o.nome)} data-k="o${k}" aria-label="${o.nome}">${ic('dx-' + slug(k))}<i>${o.cariche}</i></button>` : `<span class="ogg vuota">${ic('dx-' + slug(k))}</span>`; }).join('');
  const n = p.mano.length, mano = p.mano.map((c, i) => mini('abilita', c, c, `${F('carta', c)} ${G('carta-' + c)} data-k="a${c}" style="--r:${(i - (n - 1) / 2) * 3}deg;--y:${Math.abs(i - (n - 1) / 2) ** 2 * 1.2}px"`, utili.includes(c) ? 'serve' : mio && usabile(p, c) ? 'puoi' : '')).join('');
  const pieno = ui.zitto || p.energeni >= Math.min(7, M.spazioEn(p)), // con 7 su 8 recuperare costa più di quanto rende: non si chiede
     tasto = !mio ? ['Il tuo tavolo', `data-vista="${T.io}"`, 'spento'] : M.esausto(p) && p.fase !== 'riposa' ? ['Riposa', `${F('riposo')} ${G('turno')}`, 'chiama'] : { inizio: ['Comincia', `${A({ t: 'inizia' })} ${G('turno')}`, 'chiama'], azione: ['Fine turno', `${pieno ? A({ t: 'fine' }) : F('fine')} ${G('turno')}`, p.scelta ? 'spento' : p.azioni && !p.extra && !p.incasso ? 'chiama' : ''], fatto: ['Attendi', F('attesa'), 'spento'], riposa: p.riposo ? ['Svegliati', F('attesa'), 'chiama'] : ['Attendi', F('attesa'), 'spento'] }[p.fase];

  const pezzi = [`<header class="testa"><button class="fase" ${F('ciclo')}><b>${db.Ciclo[S.fase].Fase}</b><small>giro ${S.giro}${T.rete.codice ? ' · ' + T.rete.codice : ''}</small></button>
    ${T.rete.ruolo === 'ospite' && T.rete.stato !== 'aperta' ? `<button class="tondo rete" data-rete aria-label="Collegamento perso"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9a15 15 0 0 1 20 0M5.5 12.8a10 10 0 0 1 13 0M9 16.5a5 5 0 0 1 6 0M12 20h.01M3 3l18 18"/></svg></button>` : ''}${S.ordine.length > 1 ? S.ordine.map(id => { const g = S.giocatori[id]; return `<button class="volto ${['fatto', 'riposa'].includes(g.fase) ? 'fatto' : ''} ${p.id === id ? 'vista' : ''}" style="--c:${g.colore}" data-vista="${id}" aria-label="Tavolo di ${esc(g.nome)}">${ritratto(g.nome + id)}</button>`; }).join('') : ''}
    ${M.aperta(S, db) && S.ordine.length < 4 ? `<button class="tondo" ${F('invita')} ${G('invita')} aria-label="Invita altre persone">${ic('dx-comunita')}</button>` : ''}<button class="tondo" ${F('ricette')} ${G('ricette')} aria-label="Ricette">${ic('dx-banco-da-lavoro')}</button><button class="tondo" data-libro="indice" ${G('libro')} aria-label="Manuale">${ic('dx-lettura')}</button><button class="tondo" ${F('menu')} aria-label="Menu">☰</button><button class="compiti" ${F('passo')} ${G('compiti')}><span class="segna">${fatti}/${comp.length}</span><span>${esc(resta?.testo || 'Compiti completati')}</span></button></header>`,
  `<section class="arena"><button class="suolo" ${F('ambiente')} aria-label="Carta dell'ambiente ${ambN(p.amb)}">${sfondo(p.edificio ? 'edificio' : b, p.amb + (p.edificio || ''))}<span class="lucciole">${'<i></i>'.repeat(7)}</span></button><i class="corsia" style="--t:0">3 lontana</i><i class="corsia" style="--t:.5">2 vicina</i><i class="corsia" style="--t:1">1 contatto</i>
    <div class="luogo"><button ${F(p.edificio ? 'edificio' : 'ambiente')}><b>${p.edificio || ambN(p.amb)} ›</b></button><button class="bioma" ${F(p.edificio ? 'ambiente' : 'bioma')}>${ic(p.edificio ? 'dx-comunita' : 'bioma')}${p.edificio ? ambN(p.amb) : b} ›</button>${mio ? '' : `<span>${esc(p.nome)}</span>`}${p.difesa?.resta ? `<span class="scudo">${ic('dx-mossa')}Ferma ${p.difesa.resta}</span>` : ''}${p.contro ? `<span class="scudo">${ic('dx-mossa')}Contrattacco: ${p.contro}</span>` : ''}</div>${miniMappa(p)}
    <div class="entita">${p.entita.map((e, i) => entita(p, e, i)).join('')}</div>${riposa}${scelta ? '<p class="ordine">Scegli la zona dove arrivi</p>' : ''}</section>`, luogo,
  `<section class="mensola">${mazzo(p, 'repertorio', 'dx-topic')}<div class="guizzo" ${G('guizzo')}>${guizzo}</div>${mazzo(p, 'arsenale', 'dx-mossa')}${slot}</section>`,
  `<section class="eroe">${energia(p)}<button class="bil" ${F('energeni')} ${G('bilancia')} aria-label="Bilancia: AK ${poli(p.ak)}, KA ${poli(p.ka)}">${bilancia(p)}</button><div class="cond ${p.condizioni.length ? 'attive' : ''}" ${G('condizioni')}>${cond}</div><div class="zaino"><span class="ris" ${G('risorse')}>${ris}</span><span class="eq">${equip}</span></div></section>`,
  `<footer class="basso"><div class="mano" style="--n:${n}">${mano}</div>${mazzo(p, 'onirux', 'dx-abilita')}<button class="giro ${tasto[2]}" ${tasto[1]}>${tasto[0]}</button></footer>`];
  let m = $('.tavolo'); if (!m) { $('#app').innerHTML = '<main class="tavolo"></main>'; m = $('.tavolo'); vecchi = []; }
  // si ridisegnano solo le parti cambiate: le mosse degli altri non disturbano chi legge o sceglie
  const nuovi = pezzi.map((h, i) => { if (vecchi[i] === h && vecchi.mio === mio) return; const t = document.createElement('template'); t.innerHTML = h; const e = t.content.firstElementChild; m.children[i] ? m.children[i].replaceWith(e) : m.append(e); return e; }).filter(Boolean);
  vecchi = pezzi; vecchi.mio = mio; m.classList.toggle('affanno', p.energeni < 3 && p.fase === 'azione'); adatta();
  if (!mio) $('#app').querySelectorAll('[data-a]').forEach(x => x.removeAttribute('data-a')); // chi guarda il tavolo di un altro legge soltanto
  if (nuovi.length) scivola(prima); differenze();
  // a inizio turno, finiti i passi obbligati, la domanda sulle carte aspetta che il tavolo sia libero
  if (ui.cambio && mio && !ui.foglio && !p.nuove.length && !p.scelta && !p.prova) { ui.cambio = false; if (!ui.senzaCambio && !p.pianoFatto && !p.azioni && p.fase === 'azione' && !M.esausto(p) && p.passo >= db.avventura.ingresso && p.onirux.length + p.repertorio.length + p.arsenale.length) ui.foglio = ['cambio']; }
  // finiti i passi obbligati si chiede una volta sola se si vuole la guida passo passo
  if (!ui.chiesto && mem.get('aka-segue') === null && mio && !ui.foglio && !p.nuove.length && !p.scelta && !p.prova && p.passo >= db.avventura.ingresso) { ui.chiesto = true; mem.set('aka-segue', ''); ui.foglio = ['segui']; }
  if (mio && ui.finito !== S.avventura && !ui.foglio && !p.nuove.length && !p.scelta && !p.prova && M.finito(db, p)) { ui.finito = S.avventura; ui.foglio = ['passo']; }
  disegnaFoglio();
}

// Tutto il tavolo sta nella schermata: se lo spazio non basta, le misure (var --u) si riducono finché ci sta.
function adatta(daCapo) {
  const m = $('.tavolo'), u = document.documentElement.style; if (!m) return;
  if (daCapo) u.setProperty('--u', 1);
  for (let k = +u.getPropertyValue('--u') || 1; k > .55 && m.scrollHeight > m.clientHeight;) u.setProperty('--u', k = +(k - .03).toFixed(2));
}
addEventListener('resize', () => adatta(true));
new MutationObserver(() => adatta(true)).observe(document.body, { childList: true }); // il bollino di Netlify arriva dopo

// Quale carta della mano si vede in grande.
export function quale() {
  const g = $('.galleria'); if (!g?.clientWidth) return;
  T.ui.carta = Math.round(g.scrollLeft / g.clientWidth); $('.quale').textContent = `Carta ${T.ui.carta + 1} di ${g.children.length}`;
}
export const scorri = v => { const g = $('.galleria'); g?.scrollTo({ left: (Math.round(g.scrollLeft / g.clientWidth) + v) * g.clientWidth, behavior: 'smooth' }); };
document.addEventListener('scroll', e => { if (e.target.className === 'galleria') quale(); }, true);

/* ---------- fogli ---------- */

const testa = (t, sub = '', voce = '') => `<header><div><h2>${t}</h2>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${voce ? lib(voce) : ''}<button class="chiudi" data-chiudi aria-label="Chiudi">×</button></header>`;
const bt = (testo, a, cl = '', no = false, g = '') => `<button class="bt ${cl}" ${A(a)} ${g ? G(g) : ''} ${no ? 'disabled' : ''}>${testo}</button>`;
const pm = (nome, val, k, id) => `<div class="pm">${nome}<span><button ${A({ t: 'ritocca', k, id, d: -1 })} aria-label="${nome} meno">−</button><i>${val}</i><button ${A({ t: 'ritocca', k, id, d: 1 })} aria-label="${nome} più">+</button></span></div>`;
const mano = dentro => `<details><summary>Correggi a mano</summary>${dentro}</details>`;
const nomeVoce = v => v.tipo === 'Topic' ? `Topic ${v.nome}` : v.nome;
const spunte = (v, apri) => { const ora = v.find(c => !c.fatto); return `<ul class="spunte">${v.map(c => `<li class="${c.fatto ? 'fatto' : ''}">${esc(c.testo)}${c.fatto ? '' : `<details ${apri && c === ora ? 'open' : ''}><summary>Come si fa</summary><ol>${c.come.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`}</li>`).join('')}</ul>`; };
// Segui un'Aspirazione completata? Allora la guida torna sui compiti del passo.
const seguita = p => p.aspir.includes(T.ui.segue) ? T.ui.segue : T.ui.segue && 'passo';
const segui = (p, cosa) => { const on = seguita(p) === cosa; return `<button class="bt ${on ? 'piano' : 'oro'}" data-segui="${on ? '' : esc(cosa)}" aria-pressed="${on}">${on ? 'Guida accesa. Tocca per spegnerla' : 'Guidami passo passo'}</button>${on ? '<p class="sub">Ti indica solo le meccaniche che non hai ancora usato.</p>' : ''}`; };
const barra = (nome, icona, v, max, cl) => `<div class="barra ${cl}"><span>${ic(icona)}${nome}<b>${v}/${max}</b></span><i><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i></i></div>`;
const lettura = l => `<div class="lettura"><h3>${esc(l.titolo)}</h3>${l.testo.trim().split(/\n\n+/).map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
const spiegaOnirux = `<div class="spiega"><span class="mini mazzo onirux"><span>${ic('dx-abilita')}</span><b>Onirux</b></span><p>L'<b>Onirux</b> è il mazzo delle Abilità che possiedi e non hai in mano.</p></div>`;
// Riordinare: si tocca una carta, poi quella con cui scambiarla. Restituisce il piano da mandare, se c'è.
export function prendi(x) {
  const p = io(), v = M.pianoDi(p), da = T.ui.presa, ora = T.ui.foglio?.[1] === 'ora' || !!p.liberi?.conscio; if (x === '+annulla') { T.ui.presa = null; return { t: 'piano', mano: p.mano, via: p.onirux }; }
  if (!da) { T.ui.presa = x; return; }
  T.ui.presa = null; if (x === da) return;
  const A = [v.mano, v.onirux].find(l => l.includes(da)), i = A?.indexOf(da); if (!A) return;
  if (x[0] === '+') { A.splice(i, 1); (x === '+mano' ? v.mano : v.onirux).push(da); }
  else { const B = v.mano.includes(x) ? v.mano : v.onirux; B[B.indexOf(x)] = da; A[i] = x; }
  return { t: 'piano', mano: v.mano, via: v.onirux, ora };
}
// Che cosa manca per uno scambio, con il pulsante che porta al passo dopo.
function manca(p, cod, n) {
  const t = [...p.guizzo, ...p.repertorio].filter(k => k?.codice === cod).sort((a, b) => b.noz - a.noz)[0], qui = M.codiciAttivi(T.db, p).find(c => c.codice === cod);
  if (t?.noz >= n) return p.guizzo.includes(t) ? '' : `<p class="sub">Hai le Nozioni. Metti il Topic nel Guizzo.</p><button class="bt oro" ${F('mazzo', 'repertorio')}>Apri il Repertorio</button>`;
  const testo = t ? `Nozioni: ${t.noz} su ${n}.` : `Ti manca il Topic ${cod}${qui ? ', ' + esc(qui.da) : ''}.`;
  if (!qui) return `<p class="sub">${testo}</p>`;
  if (![...p.mano, p.slot].includes('Interiorizzare')) return `<p class="sub">${testo} Serve Interiorizzare${p.onirux.includes('Interiorizzare') ? ", che ora è nell'Onirux" : ''}.</p>${p.onirux.includes('Interiorizzare') ? `<button class="bt oro" ${F('onirux')}>Apri l'Onirux</button>` : ''}`;
  return `<p class="sub">${testo} ${t ? 'Prendi altre Nozioni' : 'Prendilo qui'} con Interiorizzare, scegliendo ${esc(qui.da)}.</p><button class="bt oro" ${F('carta', 'Interiorizzare')}>Interiorizza ${cod}</button>`;
}
function donazioni(p, e) {
  const si = p.fase === 'azione', noti = M.graditi(T.db, p);
  return `<h3>Donazioni</h3>${si ? '' : '<p>Puoi donare nel tuo turno.</p>'}<p class="sub">Ogni edificio accetta tutte le risorse. Donare non spende la tua azione. Reputazione con ${esc(e['Comunità'])}: ${p.rep > 0 ? '+' : ''}${p.rep || 0}.</p><p class="sub">${noti.length ? `Qui danno +1 Reputazione: ${noti.map(g => `${esc(g.fam)} di valore ${g.valore}, donati nello stesso turno`).join('; ')}.` : 'Per guadagnare Reputazione serve una Conoscenza che dica quale dono è gradito qui.'}</p>${p.risorse.map(r => `<div class="voce ${si ? 'apri' : ''}"><span>${esc(r.nome)}, ${r.n}<br><span class="sub">${r.fam}, vale ${M.valore(p, r)} a unità</span></span>${bt('Dona 1', { t: 'dona', codice: r.codice }, 'oro', !si)}</div>`).join('') || '<p>Non hai risorse.</p>'}`;
}
const costoCarte = (p, k) => p.liberi?.[k] ? 'Hai preso una carta nuova: in questo turno le sistemi gratis.' : p.riordinato ? 'In questo turno cambi le carte senza pagare.' : 'Cambiare le carte costa 1 Energeno in tutto. Cambiare solo l\'ordine è gratis.';
const dadiColpi = p => Math.min(9, M.secondaFila(p) + p.bonus);
const quantiExtra = p => { const x = Math.min(T.ui.extra || 0, p.extra); return p.extra ? `<p>Extra ${[0, 1, 2, 3, 4].filter(k => k <= p.extra).map(k => `<button class="bt ${k === x ? '' : 'piano'}" data-extra="${k}" aria-pressed="${k === x}">${k}</button>`).join('')}</p>` : ''; };
// I pulsanti per usare una Mossa del Guizzo, o il motivo per cui ora non si può.
function usaMossa(p, i, e) {
  const nome = p.guizzo[i].nome, r = T.db.trova('Mosse', nome), dif = r.Difensiva === 'SI', extra = Math.min(T.ui.extra || 0, p.extra), no = dadiColpi(p) + extra < 1;
  if (r.Stile !== 'Istintiva' && !p.slot?.includes(r.Stile)) return `<p class="sub">Serve lo Stile ${r.Stile} nello Slot Abilità.</p>`;
  if (!dif && r.Categoria === 'Contatto' && e.dist > 1) return '<p class="sub">Serve la distanza 1.</p>';
  const b = (t, calda, cl) => bt(t, { t: 'attacca', ent: e?.id, i, extra, cinque: -1, calda }, cl, no, calda === null ? '' : 'colpisci').replace('<button', calda === null ? '<button' : `<button data-mossa="${i}"`);
  if (dif) return b('Difenditi', false, 'oro');
  return T.db.trova('Entità', e.nome).Armatura && M.scaldato(p) ? b(`Usa ${nome} con il calore`, true, 'ka') + '<p class="sub">Spende 1 carica dell\'Attrezzo e passa l\'Armatura.</p>' + b('Senza calore', null, 'piano') : b((p.contro === nome ? 'Contrattacca con ' : 'Usa ') + nome, false, 'ka') + (p.contro === nome ? '<p class="sub">Ti sei difeso: non spende l\'azione.</p>' : '');
}
const fasce = (r, pre, on) => [1, 2, 3, 4].filter(i => r[`${pre} ${i} range`]).map(i => `<div class="fascia ${i === on ? 'on' : ''}"><b>${r[`${pre} ${i} range`]}</b><span>${esc(r[`${pre} ${i}`])}</span></div>`).join('');

// Finita un'avventura, gli stessi personaggi ne cominciano un'altra. La sceglie chi ospita.
function avanti() {
  const { S, rete } = T, manca = S.ordine.map(id => S.giocatori[id]).filter(g => !M.finito(T.db, g)), altre = T.avventure.filter(a => a.file !== S.avventura && a.file !== 'risveglio.md');
  return '<h3>Hai finito questa avventura</h3>' + (manca.length ? `<p>Si continua quando finiscono anche ${esc(manca.map(g => g.nome).join(', '))}.</p>` : rete.ruolo === 'ospite' ? `<p>${esc(S.giocatori[S.ordine[0]].nome)} sceglie come continuate.</p>`
    : `<p>Puoi continuare con ${S.ordine.length > 1 ? 'gli stessi personaggi' : 'il tuo personaggio'}. Tieni tutto quello che hai.</p>${altre.map(a => `<button class="bt oro percorso" data-avanti="${esc(a.file)}">${esc(a.titolo)}<small>${esc(a.testo)}</small></button>`).join('')}`);
}
const FOGLI = {
  passo(p) {
    const av = T.db.avventura, P = av.passi[p.passo];
    return testa(esc(P.titolo.split(' · ')[1] || P.titolo), P.titolo.split(' · ')[0], 'aspirazioni') + (M.finito(T.db, p) ? avanti() : segui(p, 'passo')) + (p.gara ? `<p class="cd su">La gara si chiude dopo ${p.gara === 1 ? 'il prossimo avanzamento' : `altri ${p.gara} avanzamenti`} del Ciclo.</p>` : '') + spunte(M.compiti(T.db, p), true)
      + (p.aspir.length ? '<h2>Aspirazioni</h2>' : '') + p.aspir.map(a => { const c = M.compitiAsp(T.db, p, a); return `<h3>${a}</h3><p>${esc(av.serve[a] || '')}</p>${c.length ? segui(p, a) + spunte(c, true) : bt('Riscuoti il premio', { t: 'riscuoti', nome: a }, 'oro')}${carta('aspirazioni', a)}`; }).join('')
      + P.letture.filter((_, i) => p.dati.includes(p.passo + 'l' + i)).map(lettura).join('')
      + `<details><summary>Sei bloccato?</summary><p>Puoi passare al passo seguente. Ricevi le sue carte, ma non i premi che ti mancano.</p>${bt('Salta questo passo', { t: 'passo' }, 'piano', p.passo > av.passi.length - 2)}</details>`;
  },
  segui: () => testa('Vuoi una guida passo passo?') + '<p>La prima volta che serve una meccanica ti mostro che cosa toccare. Dalla seconda volta fai da te.</p><div class="sino" style="--g:1"><button class="bt oro" data-segui="passo">SÌ</button><button class="bt piano" data-chiudi>NO</button></div><p class="sub">Per accenderla o spegnerla tocca il compito, in alto.</p>',
  ent(p, id) {
    const e = p.entita.find(x => x.id === id); if (!e) return; const dado = +T.db.trova('Entità', e.nome).Dado.slice(1);
    const ins = p.insegna?.id === id ? `<h3>Che cosa vuoi imparare? ${lib('insegnamento')}</h3>${(T.db.avventura.insegna[e.nome] || []).map((v, i) => bt(nomeVoce(v), { t: 'impara', i }, 'oro', false, 'impara-' + v.nome)).join('') || '<p>Niente di utile per questa avventura.</p>'}` : '';
    return testa(e.nome, `Distanza ${e.dist}, ${LONTANO[e.dist]}${e.fugge ? ' · fugge' : ''}${e.esausta ? ' · Esausta' : ''}`, 'entita') + ins + presenza(p, e) + (e.ostile ? '' : barra('Pazienza', 'dx-neutra', e.paz, 11, 'verde')) + barra('Resistenza', 'danno-contundente', vita(e), e.nero || dado, 'rossa')
      + carta('entita', e.nome) + (e.condizioni.length ? `<p>Condizioni: ${e.condizioni.map(c => c.nome + ' ' + c.v).join(', ')}</p>` : '')
      + mano(pm('Distanza', e.dist, 'dist', id) + (e.ostile ? pm('Danni', e.danni, 'danni', id) + pm('Cubo nero', e.nero, 'nero', id) : pm('Pazienza', e.paz, 'paz', id)) + bt("Togli dall'area", { t: 'ritocca', k: 'via', id }, 'piano'));
  },
  lontana(p, id) { const e = p.entita.find(x => x.id === id); return e && testa('Non è ingaggiata', '', 'distanza') + `<p>${e.nome} è a distanza 3. Per conversare avvicinati a 2, per le Mosse di Contatto a 1.</p>` + (p.mano.includes('Presenza') || p.slot === 'Presenza' ? bt('Avvicinati con Presenza', { t: 'presenza', ent: id, verso: -1 }, 'oro') + bt('Mandala via con Presenza', { t: 'presenza', ent: id, verso: 1 }, 'piano') : '<p>Ti serve la carta Presenza.</p>'); },
  attacco(p, id) {
    const e = p.entita.find(x => x.id === id), m = p.guizzo.map((c, i) => [c, i]).filter(([c]) => c?.t === 'mossa'); if (!e) return;
    if (!m.length) return testa('Ti serve una Mossa', '', 'combattere') + `<p>Nel Guizzo non hai una Mossa. ${p.arsenale.length ? 'Prendila dall\'Arsenale.' : 'Non ne conosci ancora.'}</p>${p.arsenale.length ? `<button class="bt oro" ${F('mazzo', 'arsenale')}>Apri l'Arsenale</button>` : ''}`;
    const n = dadiColpi(p), x = Math.min(T.ui.extra || 0, p.extra);
    return testa(`Attacca ${e.nome}`, `${n + x} dadi${n ? '' : '. La seconda fila di Energeni è vuota'}`, 'combattere') + barra('Resistenza', 'danno-contundente', vita(e), e.nero || +T.db.trova('Entità', e.nome).Dado.slice(1), 'rossa')
      + quantiExtra(p)
      + `<div class="scelte">${m.map(([c, i]) => `<div>${carta('mosse', c.nome)}${usaMossa(p, i, e)}</div>`).join('')}</div>`;
  },
  carta(p, nome) {
    const r = abil(nome); if (!r) return; const q = M.requisiti(T.db, p, nome), ok = q.every(x => x.ok), usa = (t, a, g) => bt(t, a, 'oro', !ok, g); let u = '';
    if (nome === 'Percorrere') u = `<button class="bt oro" ${F('mappa')} ${G('usa')}>Apri la mappa</button><p class="sub">Per cambiare zona nello stesso ambiente tocca la zona. È gratis, una volta per turno.</p>`;
    else if (nome === 'Presenza') u = (inFuga(p) ? `<div class="riga-u"><b>Tutte le ingaggiate</b>${tutte(!ok)}</div>` : '') + p.entita.map(e => `<div class="riga-u"><b>${e.nome}</b>${bt('Avvicinati', { t: 'presenza', ent: e.id, verso: -1 }, 'oro', !ok || e.dist < 2, 'avvicina-' + e.nome)}${bt(e.dist > 2 ? 'Mandala via' : 'Allontanati', { t: 'presenza', ent: e.id, verso: 1 }, '', !ok)}</div>`).join('');
    else if (nome === 'Interiorizzare') u = codici(p, ok);
    else if (r.Tipo === 'Linguaggio') u = p.entita.filter(e => e.dist < 3 && T.db.trova('Entità', e.nome).Linguaggio === nome).map(e => usa(`Conversa con ${e.nome}`, { t: 'conversa', ent: e.id })).join('');
    else if (r.Tipo === 'Istinto' && r.Codice[0] === 'S') u = p.condizioni.filter(c => T.db.trova('Condizioni', c.nome).Istinto === r.Codice).map(c => usa(`Usa su ${c.nome}`, { t: 'cura', cond: c.nome }, 'usa')).join('');
    else if (r.Tipo === 'Istinto') u = M.uscite(T.db, p.amb).filter(x => x.ost?.codice === r.Codice).map(x => usa(`Supera l'ostacolo verso ${ambN(x.a)}`, { t: 'vai', amb: x.a }, 'usa')).join('');
    else if (r.Tipo === 'Banco') u = [...p.guizzo, ...p.repertorio].filter(t => t?.ricetta).map(t => usa(`Lavora ${t.nome}`, { t: 'lavora', topic: t.id }, 'usa')).join('');
    else u = usa(r.Tipo === 'Raccolta' ? 'Raccogli' : 'Usa', { t: 'gioca', nome }, 'usa');
    const o = r.Tipo && M.spinta(T.db, p, r), cd = r.Tipo && M.vantaggio(T.S, T.db, p, r) || (o ? `Dopo il lancio puoi rilanciare un dado con 1 carica di ${o.nome}. Ne ha ${o.cariche}.` : '');
    return `<button class="chiudi" data-chiudi aria-label="Chiudi">×</button><div class="aperta">${carta('abilita', nome)}<div><ul class="requisiti">${q.map(x => `<li class="${x.ok ? 'si' : 'no'}">${esc(x.testo)}</li>`).join('')}</ul>${cd ? `<p class="cd su">${ic('cd-piu')} ${esc(cd)}</p>` : ''}${u}</div></div>${p.mano.includes(nome) ? `<button class="bt piano" ${F('onirux')}>Apri l'Onirux</button>` : ''}`;
  },
  topic(p, id) {
    const i = p.guizzo.findIndex(t => t?.id === id), t = p.guizzo[i] || p.repertorio.find(x => x.id === id); if (!t) return;
    return testa(esc(t.titolo || t.nome), `Topic ${t.codice}, ${t.nome}`, 'conoscenze') + (p.noz && i >= 0 ? `<p class="cd su">Hai ${p.noz} Nozioni da assegnare. ${bt('Mettine 1 qui', { t: 'nozione', i }, 'oro')}</p>` : '') + (p.incasso ? '<p class="cd su">Incasso. Scegli una Conoscenza.</p>' : '')
      + (t.ricetta ? carta('ricetta', id) + bt('Lavora', { t: 'lavora', topic: id }, 'oro', false, 'lavora') : '')
      + `<div class="aperta">${carta('topic', t)}<div>${M.rametto(T.db, p, t).map((r, k) => { const si = !r.presa && p.incasso && !r.manca.length; return `<div class="voce ${r.presa ? 'presa' : si ? 'apri' : ''}"><span>${esc(r.testo)}${r.presa ? '' : `<br><span class="sub">${ic('nozione')} ${r.noz}${r.manca.length ? ' · ' + esc(r.manca.join(', ')) : ''}</span>`}</span>${si ? bt('Prendi', { t: 'conoscenza', topic: id, i: k }, 'oro', false, 'conoscenza-' + k) : ''}</div>`; }).join('')}</div></div>
      <button class="bt piano" ${F('frase', id)}>${t.titolo ? 'Cambia la frase' : 'Scrivi la frase'}</button>${i >= 0 ? `<button class="bt piano" ${F('mazzo', 'repertorio')}>Cambia carta</button>` : ''}${mano(pm('Nozioni', t.noz, 'noz', id))}`;
  },
  frase(p, id) { const t = [...p.guizzo, ...p.repertorio].find(k => k?.id === id); return t && testa('La tua frase', `Topic ${t.codice}, ${t.nome}`, 'topic') + contesto(t) + `<label for="frase" class="nv">Frase</label><textarea id="frase" maxlength="70" rows="2" placeholder="Come inizieresti il discorso?">${esc(t.titolo || '')}</textarea><button class="bt oro" data-titola="${id}">Salva</button>`; },
  // Le Ricette che hai e, velate, quelle che puoi ancora scoprire: si vede solo quanti ingredienti chiedono.
  ricette(p) {
    const mie = [...p.guizzo, ...p.repertorio].filter(t => t?.ricetta), altre = T.db.Oggetti.filter(o => o['Ricetta (Famiglie)'] && !mie.some(t => t.nome === o.Nome));
    const ing = (v, cl = '') => `<span class="ingr ${cl}">${v.map(i => `<i class="${i?.polo || ''}">${i ? ic('fam-' + slug(i.fam)) : '?'}</i>`).join('')}</span>`;
    const fonti = o => [...new Set(T.db.Rametti.filter(k => k.Conoscenza.startsWith(`Topic «${o.Nome}»`)).map(k => k.Topic))];
    return testa('Ricette', `${mie.length} su ${mie.length + altre.length}`, 'creare') + (mie.length ? '' : '<p>Non hai ancora Ricette.</p>')
      + mie.map(t => { const o = T.db.trova('Oggetti', t.nome); return `<button class="ric" ${F('topic', t.id)}><span class="fig">${foto('oggetti', t.nome, '')}</span><span><b>${esc(t.nome)}</b><small>${o.Banco} · ${t.ricetta.map(i => `${i.fam} ${i.polo}`.trim()).join(', ')}</small>${ing(t.ricetta)}</span></button>`; }).join('')
      + (altre.length ? '<h3>Da scoprire</h3>' : '') + altre.map(o => { const n = o['Ricetta (Famiglie)'].split(' · ').length, f = fonti(o); return `<details><summary class="ric velata"><span class="fig">${foto('oggetti', o.Nome, '')}</span><span><b>${esc(o.Nome)}</b><small>${n} ingredienti</small>${ing(Array(n).fill(null))}</span></summary><p class="approfondisci">${ic('dx-topic')} <span><b>Devi approfondire questa cosa.</b> ${f.length ? `Ne sa di più chi conosce ${f.map(x => `«${esc(x)}»`).join(' o ')}. Prendi quel Topic, conversa e accumula Nozioni, poi scambiale o fai un Incasso.` : 'Conversa e scambia Nozioni negli edifici.'}</span></p></details>`; }).join('');
  },
  mossa(p, i) { const c = p.guizzo[i]; if (!c?.nome) return; const dif = T.db.trova('Mosse', c.nome).Difensiva === 'SI', n = dadiColpi(p) + Math.min(T.ui.extra || 0, p.extra); return testa(c.nome, dif ? `${n} dadi${n ? '. Coprono le facce della Mossa' : '. La seconda fila di Energeni è vuota'}` : 'Per usarla tocca le spade sotto un\'Entità', dif ? 'difendersi' : 'combattere') + (dif ? quantiExtra(p) + usaMossa(p, i) : '') + carta('mosse', c.nome) + `<button class="bt piano" ${F('mazzo', 'arsenale')}>Cambia carta</button>`; },
  cambio(p) {
    return testa('Vuoi cambiare le carte?', '', 'carte') + spiegaOnirux + `<p>Puoi scambiarle con quelle in mano. ${costoCarte(p, 'conscio')}</p><div class="sino" style="--g:1"><button class="bt oro" ${F('onirux', 'ora')}>SÌ</button><button class="bt piano" data-chiudi>NO</button></div><button class="bt piano" data-cambio>No, e non chiedermelo più</button><p class="sub">Per riaccendere la domanda tocca il mazzo Onirux, accanto alle carte in mano.</p>`;
  },
  // la mano in grande, una carta alla volta: si scorre col dito o con le frecce
  conscio(p) {
    return testa('Conscio', `<span class="quale"></span>`, 'carte') + `<div class="galleria">${p.mano.map(n => `<div>${carta('abilita', n)}<button class="bt oro" ${F('carta', n)}>Apri ${esc(n)}</button></div>`).join('')}</div><div class="sotto-g"><button class="tondo" data-scorri="-1" aria-label="Carta prima">‹</button><button class="bt" ${F('onirux')}>${ic('dx-abilita')} Onirux, ${p.onirux.length}</button><button class="tondo" data-scorri="1" aria-label="Carta dopo">›</button></div>`;
  },
  onirux(p, ora) {
    ora ||= p.liberi?.conscio; const v = M.pianoDi(p), mio = p.id === T.io, presa = mio && T.ui.presa, tocca = n => mio ? `data-presa="${esc(n)}" aria-pressed="${presa === n}"` : '';
    const fila = (v, qui) => `<div class="carte-o">${v.map(n => mini('abilita', n, n, tocca(n), presa === n ? 'presa' : '')).join('')}${presa && !v.includes(presa) && (qui !== '+mano' || v.length < 7) ? `<button class="mini vuoto" data-presa="${qui}">Sposta qui</button>` : v.length ? '' : '<p class="sub">Non ci sono carte.</p>'}</div>`;
    return testa('Onirux', '', 'carte') + spiegaOnirux + `<p>${presa ? `Ora tocca la carta con cui scambiare ${esc(presa)}.` : 'Tocca una carta, poi quella con cui vuoi scambiarla. Così cambi anche l\'ordine della mano.'}</p>
      <p class="quando"><b>${ora ? 'Vale subito.' : 'Vale dal tuo prossimo turno.'}</b> ${v.scambi || ora ? costoCarte(ora ? p : {}, 'conscio') : ''}</p><h3>In mano, ${v.mano.length} su 7</h3>${fila(v.mano, '+mano')}<h3>Nell'Onirux</h3>${fila(v.onirux, '+onirux')}${mio && p.piano ? '<button class="bt piano" data-presa="+annulla">Annulla i cambi</button>' : ''}<h3>Guizzo</h3><button class="bt" ${F('mazzo', 'repertorio')}>Repertorio, ${p.repertorio.length}</button><button class="bt" ${F('mazzo', 'arsenale')}>Arsenale, ${p.arsenale.length}</button>`
      + `<button class="bt piano" data-cambio aria-pressed="${!T.ui.senzaCambio}">Domanda a inizio turno: ${T.ui.senzaCambio ? 'spenta' : 'accesa'}</button>`;
  },
  mazzo(p, k) {
    if (k === 'guizzo') return testa('Guizzo', 'Le due carte pronte', 'guizzo') + `<p>Scegli da quale mazzo prendere la carta.</p><button class="bt" ${F('mazzo', 'repertorio')}>Repertorio, ${p.repertorio.length}</button><button class="bt" ${F('mazzo', 'arsenale')}>Arsenale, ${p.arsenale.length}</button>`;
    const v = p[k];
    return testa(k === 'repertorio' ? 'Repertorio' : 'Arsenale', v.length ? 'Dalla prima che arriva all\'ultima' : 'Il mazzo è vuoto', 'guizzo') + `<ol class="pila">${v.map((c, n) => `<li><span class="num">${n + 1}ª</span>${c.t === 'topic' ? topicMini(c, F('topic', c.id), '', c.codice) : mini('mosse', c.nome, c.nome, '')}<span>${[0, 1].map(i => bt(p.guizzo[i] ? `Al posto di ${esc(p.guizzo[i].titolo || p.guizzo[i].nome)}` : `Nel Guizzo ${i + 1}`, { t: 'guizzo', i, da: k, k: n }, 'piano')).join('')}</span></li>`).join('')}</ol>${v.length ? `<p class="sub">${costoCarte(p, 'guizzo')}</p>` : ''}`;
  },
  oggetto(p, cat) { const o = p.equip[cat]; if (!o) return; const r = T.db.trova('Oggetti', o.nome); return testa(o.nome, `${cat}, Tier ${o.tier}. Cariche ${o.cariche}`) + carta('oggetti', o.nome) + `<p>${esc(r['Effetto 1'])}</p>` + (/CD\+ a/.test(r['Effetto 1']) ? '<p class="sub">La carica si spende dopo il lancio, se scegli di rilanciare.</p>' : /carica/.test(r['Effetto 1']) ? bt('Spendi 1 carica', { t: 'carica', cat }, 'oro', !o.cariche) : '') + ricarica(p, o, cat); },
  risorsa(p, cod) { const r = p.risorse.find(x => x.codice === cod); if (!r) return; return testa(esc(r.nome), `${r.n} unità · ${r.fam} · ${r.rar} · ${r.ess} · polo ${r.polo}`, 'risorse') + carta('risorse', cod) + tratta(p, r) + (r.n > 1 ? bt('Lascia 1 unità', { t: 'lascia', codice: cod, uno: true }) : '') + bt(r.n > 1 ? `Lascia tutte e ${r.n}` : 'Lascia questa risorsa', { t: 'lascia', codice: cod }, 'ka') + mano(pm('Unità', r.n, 'risorsa', cod)); },
  // La tabella dell'E20 del bioma, con la casella dell'ultimo lancio fatto qui.
  bioma(p) {
    const u = p.e20?.amb === p.amb && p.e20.bioma && p.e20, nome = u ? u.bioma : M.bioma(T.db, p); if (!nome) return; const r = T.db.trova('Biomi', nome), qui = u ? u.lato : p.zona === 'i' ? 'Impervio' : 'Variante';
    return testa(nome, u ? `Ultimo E20: ${u.terr ? '20, poi ' : ''}${u.n}` : 'Qui non è ancora uscito un E20', 'zone') + (u?.terr ? `<h3>Territorio, ${qui}</h3>${fasce(T.db.Territorio.find(t => t.Lato.includes(qui)), 'Slot', u.i)}` : '')
      + [qui, qui === 'Variante' ? 'Impervio' : 'Variante'].map(l => `<h3>${ic(l === 'Variante' ? 'zona-variante' : 'zona-ostacolo')} ${l}</h3>${fasce(r, l, u && !u.terr && l === qui ? u.i : 0)}<div class="fascia ${u?.terr && l === qui ? 'on' : ''}"><b>20</b><span>Si lancia di nuovo sulla carta Territorio.</span></div>`).join('') + `<p class="sub">${esc(r.Descrizione)}</p><button class="bt" ${F('ambiente')}>Carta di ${ambN(p.amb)}</button>`;
  },
  cond(p, nome) {
    const c = p.condizioni.find(x => x.nome === nome); if (!c) return; const r = T.db.trova('Condizioni', nome), ist = T.db['Abilità'].find(a => a.Tipo === 'Istinto' && a.Codice === r.Istinto), ha = ist && [...p.mano, p.slot].includes(ist.Nome);
    return testa(`${nome} ${c.v}`, `${r.Faccia === 'Nera' ? 'Letale' : 'Lieve'}${r.Freccia ? r.Freccia === '▲' ? ', sale a ogni turno' : ', scende a ogni turno' : ''}`, 'condizioni') + `<div class="aperta">${carta('condizioni', nome)}<div><p>${esc(r.Effetto)}</p><p>${esc(r.Rimozione)}</p><p class="sub">Se la somma delle Condizioni supera il dado più ${r.Faccia === 'Nera' ? 'basso' : 'alto'}, la Prova fallisce.</p></div></div>`
      + (ist ? `<button class="bt oro" ${F('carta', ha ? ist.Nome : 'Interiorizzare')}>${ha ? `Usa ${ist.Nome}` : `Prendi ${ist.Nome} con Interiorizzare`}</button>` : '') + mano(pm('Valore', c.v, 'cond', nome));
  },
  mappa(p) {
    const { db } = T, u = M.uscite(db, p.amb), n = u.length, posto = (i, q, r) => { const a = i / q * 6.283 - 1.57; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }, vicini = [p.amb, ...u.map(x => x.a)], ombre = [];
    const nodi = u.map((x, i) => { const [X, Y] = posto(i, n, 31), via = M.uscite(db, x.a).filter(y => !vicini.includes(y.a) && !ombre.some(o => o.a === y.a)); via.forEach((y, j) => { const [a, b] = posto(i + (j - (via.length - 1) / 2) * .62, n, 44); ombre.push({ a: y.a, x: a, y: b, X, Y }); }); return { ...x, X, Y }; });
    const puoi = x => !p.edificio && p.fase === 'azione' && (x.ost ? p.zona === 'i' : p.zona !== 's');
    const altri = a => Object.values(T.S.giocatori).filter(g => g.amb === a), ped = a => T.S.ordine.length < 2 ? '' : `<span class="chi">${altri(a).map(g => `<i style="--c:${g.colore}" title="${esc(g.nome)}"></i>`).join('')}</span>`;
    return testa('Mappa', p.edificio ? `Esci da ${p.edificio} per spostarti` : p.zona === 's' ? 'Dalla Zona di Sosta non si parte. Vai prima in Zona Variante o Impervia' : 'Le uscite rosse hanno un ostacolo e si superano dalla Zona Impervia', 'mappa') + `<div class="carta-m"><svg viewBox="0 0 100 100" aria-hidden="true">${ombre.map(o => `<path d="M${o.X} ${o.Y}L${o.x} ${o.y}" class="tenue"/>`).join('')}${nodi.map(x => `<path d="M50 50L${x.X} ${x.Y}" class="${x.ost ? 'rossa' : ''}"/>`).join('')}</svg>
      ${ombre.map(o => { const v = p.luoghi.includes(o.a), k = v ? 'button' : 'span'; return `<${k} class="nodo ombra ${v ? 'visto' : ''}" style="left:${o.x}%;top:${o.y}%" ${v ? F('ambiente', o.a) : ''}>${v ? ambN(o.a) : '?'}${ped(o.a)}</${k}>`; }).join('')}<button class="nodo qui" style="left:50%;top:50%" ${F('ambiente')}><b>${ambN(p.amb)}</b><small>sei qui</small>${ped(p.amb)}</button>
      ${nodi.map(x => `<button class="nodo ${puoi(x) ? 'puoi' : ''} ${x.ost ? 'ost' : ''}" style="left:${x.X}%;top:${x.Y}%" ${p.luoghi.includes(x.a) ? F('ambiente', x.a) : A({ t: 'vai', amb: x.a })} ${G('nodo-' + x.a)}><b>${ambN(x.a)}</b>${x.ost ? `<small>${ic('ostacolo')}${esc(x.ost.nome)} ${x.ost.codice}</small>` : ''}${p.luoghi.includes(x.a) ? '<small class="gia">già visto</small>' : ''}${ped(x.a)}</button>`).join('')}</div>` + (T.S.ordine.length > 1 ? `<div class="dove">${T.S.ordine.map(id => { const g = T.S.giocatori[id]; return `<span><i style="--c:${g.colore}"></i>${esc(g.nome)}, ${g.edificio ? g.edificio + ', ' : ''}${ambN(g.amb)}</span>`; }).join('')}</div>` : '')
      + (M.edifici(db, p.amb).length && !p.edificio ? `<h3>Edifici ${lib('edifici')}</h3>${M.edifici(db, p.amb).map(e => bt(`${ic('dx-comunita')} ${e.Nome}`, { t: 'vai', edificio: e.Nome }, p.zona === 's' ? 'oro' : 'piano', false, 'casa-' + e.Nome)).join('')}` : '') + `<h3>Posti in cui sei stato</h3><p class="sub">Tocca un posto per vedere la sua carta.</p>${p.luoghi.map(a => `<button class="bt piano" ${F('ambiente', a)}>${ambN(a)}</button>`).join('')}`;
  },
  edificio(p) {
    if (!p.edificio) return; const e = T.db.trova('Edifici', p.edificio), si = p.fase === 'azione';
    return testa(e.Nome, `${ambN(p.amb)} · ${e.Premi}`, 'edifici') + `<h3>Scambi</h3>${si ? '' : '<p>Puoi scambiare nel tuo turno.</p>'}${T.db.Scambi.filter(s => s.Edificio === p.edificio).map((s, i) => { const ha = p.guizzo.some(k => k?.t === 'topic' && (k.codice === s.Topic || s.Topic === 'qualsiasi') && k.noz >= +s.Nozioni); return `<div class="voce ${si && ha ? 'apri' : ''}"><span>${esc(s.Premio)}<br><span class="sub">${ic('nozione')} ${s.Nozioni} su ${s.Topic}, nel Guizzo</span>${s.Topic === 'qualsiasi' ? '' : manca(p, s.Topic, +s.Nozioni)}</span>${bt('Scambia', { t: 'scambia', i }, 'oro', !si || !ha)}</div>`; }).join('') || '<p>Nessuno.</p>'}` + donazioni(p, e) + '<h3>Che cosa può succedere a inizio turno</h3>' + fasce(e, 'Fascia', [1, 2, 3, 4].find(i => p.fasciaE && e['Fascia ' + i] === p.fasciaE));
  },
  ambiente(p, amb = p.amb) {
    const a = T.db.amb(amb), via = amb !== p.amb && M.uscite(T.db, p.amb).find(x => x.a === amb);
    return testa(a.Nome, `Ambiente ${a.Tipo}`, 'riposo') + carta('ambienti', a.Nome) + `<h3>${ic('ric-riposo')} Come si riposa qui</h3><p>${esc(a['Campo Base'])}</p>${via ? `<button class="bt oro" ${A({ t: 'vai', amb })} ${G('nodo-' + amb)}>Vai qui${via.ost ? `, ${esc(via.ost.nome)}` : ''}</button>` : ''}<button class="bt" ${F('mappa')}>Apri la mappa</button>`;
  },
  riposo(p) {
    const s = T.ui.siesta ||= ['fatica'], o = (k, t) => `<button class="bt ${s.includes(k) ? '' : 'piano'}" data-siesta="${k}" aria-pressed="${s.includes(k)}">${t}</button>`;
    return testa('Riposo', `${ambN(p.amb)} è un ambiente ${T.db.amb(p.amb).Tipo}. ${esc(T.db.amb(p.amb)['Campo Base'])}`, 'riposo') + (!M.esausto(p) && p.entita.some(e => e.dist < 3) ? `<p class="allarme">Con un'Entità ingaggiata non puoi riposare. Allontanati a distanza 3.</p><button class="bt oro" ${F('carta', 'Presenza')}>Usa Presenza</button>` : p.entita.length ? '<p>Le Entità nella tua area se ne andranno.</p>' : '') + `<h3>Dormita</h3><p>Togli tutte le Fatiche, riempi gli Energeni, togli le Lievi e stabilizza le Letali.</p>${bt('Dormi', { t: 'riposa', lungo: true }, 'oro')}<h3>Siesta, scegli 2 cose</h3>${o('fatica', 'Togli 4 Fatiche')}${o('condizione', 'Cura 1 Condizione')}${Object.values(p.equip).some(x => x && Object.values(T.db.trova('Oggetti', x.nome)).includes('Rigenerante')) ? o('oggetto', "Ricarica l'oggetto") : ''}<p>${bt('Fai la Siesta', { t: 'riposa', opz: s }, '', !s.length)}</p>`;
  },
  // Meno Energeni restano, più il SÌ cresce e il NO si riduce. Se la prossima Fatica rende Esausti, i due restano uguali e un avviso lo dice.
  fine(p) {
    const n = p.energeni, rischio = p.fatica > 3, si = rischio ? 1 : 1 + 1.5 * ((8 - n) / 8) ** 3, no = rischio ? 1 : Math.max(.16, 1 - ((8 - n) / 7) ** 2);
    return testa(n < 4 ? 'Stai finendo gli Energeni' : `Hai ${n} Energeni su ${M.spazioEn(p)}`, '', 'energeni') + `<div class="cubi">${Array.from({ length: 8 }, (_, i) => `<i class="cr ${i < n ? 'e' : ''}"></i>`).join('')}</div><p class="grande">Vuoi recuperarli?</p>${rischio ? '<p class="allarme">Hai 4 Fatiche. Con un\'altra diventi Esausto e puoi solo riposare.</p>' : ''}
      <div class="sino"><button class="bt oro si" style="--g:${si.toFixed(2)}" ${A({ t: 'fine', recupero: true })}>SÌ</button><button class="bt piano no" style="--g:${no.toFixed(2)}" ${A({ t: 'fine' })} aria-label="No, chiudi il turno">NO</button></div><button class="bt piano" data-zitto ${A({ t: 'fine' })}>No, e non chiedermelo finché non spendo un Energeno</button><p class="sub">Il recupero lancia un D12, ti rende altrettanti Energeni e costa 1 Fatica.</p>`;
  },
  attesa() { const { S } = T; return testa('Si aspetta') + S.ordine.map(id => S.giocatori[id]).filter(g => !['fatto', 'riposa'].includes(g.fase)).map(g => `<p>${esc(g.nome)} sta giocando.</p>`).join('') + (io().riposo ? `<p>Hai riposato. Il Ciclo avanza quando avranno riposato tutti. Se non vuoi aspettare puoi svegliarti: torni a giocare dal prossimo giro e il tuo Riposo conta lo stesso per il Ciclo.</p>${bt('Svegliati', { t: 'sveglia' }, 'oro')}` : ''); },
  ciclo() { const c = T.db.Ciclo[T.S.fase]; return testa(c.Fase, T.S.meteo ? `Meteo ${esc(T.S.meteo)}` : '', 'ciclo') + `<p>${esc(c.Percezione)}</p><h3>Effetto di fase</h3><p>${esc(c['Effetto di fase'])}</p><h3>Meteo</h3><p class="sub">Si lancia quando il Ciclo avanza e vale fino al prossimo avanzamento.</p>` + fasce(c, 'Meteo', [1, 2].find(i => T.S.meteo.endsWith(c['Meteo ' + i]))); },
  energeni(p) { return testa('Energeni e bilancia', 'Il gioco li sposta da solo', 'energeni') + `<div class="legenda"><span><i class="cr e"></i>Energeni ${p.energeni}</span><span><i class="cr x"></i>Extra ${p.extra}</span><span><i class="cr f"></i>Fatica ${p.fatica}</span></div>${p.maxExtra || p.extra ? '' : '<p>La fila Extra si apre con il primo Riposo.</p>'}<div class="bil grande">${bilancia(p)}</div>${T.ui.zitto ? '<p>A fine turno non ti chiedo se vuoi recuperare, finché non spendi un Energeno.</p><button class="bt oro" data-chiedi>Chiedimelo di nuovo</button>' : ''}` + mano(pm('Energeni', p.energeni, 'energeni') + pm('Extra', p.extra, 'extra') + pm('Fatica', p.fatica, 'fatica') + pm('AK', poli(p.ak), 'ak') + pm('KA', poli(p.ka), 'ka')); },
  libro(p, id) { return testa(id === 'indice' ? 'Manuale' : titolo(id)) + `<div class="manuale">${pagina(id)}</div>`; },
  musica() { return testa('Musica') + foglioMusica(); },
  invita() { return testa('Invita', '', 'insieme') + tavoloRete(); },
  menu() {
    const { S, rete } = T;
    return testa('Il tavolo') + tavoloRete() + `<p><button class="bt" ${F('ciclo')}>${T.db.Ciclo[S.fase].Fase}</button><button class="bt" ${F('musica')}>Musica</button><button class="bt" data-libro="indice">Manuale</button><button class="bt" data-guida>${T.ui.senzaGuida ? 'Riaccendi la guida' : 'Spegni la guida'}</button></p>`
      + (rete.ruolo === 'host' && S.ordine.length > 1 ? '<button class="bt" data-forza>Passa al giro dopo</button><p class="sub">Serve se un giocatore se n\'è andato. Chi ospita deve tenere questa pagina aperta.</p>' : '') + '<button class="bt piano" data-esci>Torna all\'ingresso</button>'
      + `<h3>Diario</h3><ul class="diario">${S.diario.slice(-40).reverse().map(d => `<li><b style="color:${S.giocatori[d.g]?.colore || ''}">${esc(S.giocatori[d.g]?.nome || '')}</b> ${esc(d.t)}</li>`).join('')}</ul>`;
  },
};
// Codice, invito e stato della rete: nella sala d'attesa, nel menu e nel foglio Invita.
export function tavoloRete() {
  const { S, rete } = T, chi = S.giocatori[S.ordine[0]].nome;
  if (!rete.codice || rete.stato === 'errore') return `<p>${rete.stato === 'errore' ? 'La rete non è disponibile. Puoi giocare da solo.' : 'Stai giocando da solo.'}</p>${window.Peer ? '<button class="bt oro" data-ospita>Apri il tavolo ad altri</button>' : ''}`;
  if (S.ordine.length > 3) return '<p>Il tavolo è pieno, siete in 4.</p>';
  if (!M.aperta(S, T.db)) return `<p>Altre persone possono unirsi quando ${esc(chi)} ha finito i primi ${T.db.avventura.ingresso} passi.</p>`;
  return `<p>Codice <b class="codice-r">${rete.codice}</b></p><p class="sub">${{ attesa: 'Apro il tavolo in rete…', aperta: 'Il tavolo è aperto. Manda il link, oppure detta il codice.', persa: 'Collegamento perso, riprovo…' }[rete.stato] || ''}</p><button class="bt oro" data-invita>Manda l'invito</button><button class="bt piano" data-copia>Copia il link</button>`;
}
// Con 2 o più Entità ingaggiate ci si può allontanare da tutte con una sola Prova.
const tratta = (p, r) => { const t = M.trattamento(T.db, p, r), qui = t && M.banchiQui(T.db, p).some(b => b.Tipo === t.banco); return r.tratt ? '<p>L\'hai già trattata.</p>' : t ? `<p>${esc(t.testo)}</p>${bt('Tratta', { t: 'tratta', codice: r.codice }, 'oro', !qui)}${qui ? '' : `<p class="sub">Serve un Banco di tipo ${t.banco}.</p>`}` : ''; };
function ricarica(p, o, cat) {
  const c = M.ricaricaCon(T.db, p, o); if (!c) return ''; const n = p.risorse.find(r => r.nome === c.risorsa)?.n || 0, pieno = o.cariche >= o.tier - o.danni;
  return `<h3>Ricaricare</h3>` + (c.sa ? bt(`Ricarica con 1 ${c.risorsa}`, { t: 'ricarica', cat }, 'oro', pieno || !n || p.fase !== 'azione') + `<p class="sub">${pieno ? 'Ha già tutte le cariche.' : `Ne hai ${n}. Aggiunge 1 carica e non spende la tua azione.`}</p>` : `<p>Non sai ancora come si fa. Lo dice una Conoscenza del Topic ${esc(o.nome)}, ${c.cod}.</p>`);
}
const inFuga = p => p.entita.filter(e => e.dist < 3).length > 1, tutte = no => bt('Allontanati da tutte', { t: 'presenza', ent: 'tutte' }, '', no, 'allontana-tutte');
// Le due mosse di Presenza verso un'Entità, con il motivo quando non si può.
function presenza(p, e) {
  if (![...p.mano, p.slot].includes('Presenza')) return '';
  const no = M.requisiti(T.db, p, 'Presenza').filter(x => !x.ok);
  return `<div class="riga-u"><b>${ic('movimento')} Presenza</b>${bt('Avvicinati', { t: 'presenza', ent: e.id, verso: -1 }, 'oro', no.length || e.dist < 2, 'avvicina-' + e.nome)}${bt(e.dist > 2 ? 'Mandala via' : 'Allontanati', { t: 'presenza', ent: e.id, verso: 1 }, '', no.length)}${e.dist < 3 && inFuga(p) ? tutte(no.length) : ''}</div>${no.length ? `<p class="sub">Per usarla ti manca: ${esc(no.map(x => x.testo).join(', '))}.</p>` : ''}`;
}
function codici(p, ok) {
  return `<h3>Scegli un codice ${lib('interiorizzare')}</h3><p class="sub">Le Nozioni vanno solo sui Topic nel Guizzo.</p><div class="codici">${M.codiciAttivi(T.db, p).map(({ codice: c, da }) => `<button ${A({ t: 'interiorizza', codice: c })} ${G('cod-' + c)} ${ok ? '' : 'disabled'}><span class="fig">${soggetto(c, da)}</span><b>${esc(da)}</b><i>${c}</i></button>`).join('') || '<p>Qui non ci sono codici.</p>'}</div>`;
}

/* ---------- carta nuova, Prova, scelte ---------- */

export const DOVE = { abilita: ['Mettila in mano', '.mano'], topic: ['Mettilo tra i pensieri', '[data-g="guizzo"]'], mosse: ["Mettila nell'Arsenale", '.mazzo.arsenale'], aspirazioni: ['Prendi il compito', '.compiti'], oggetti: ['Equipaggia', '.eq'], lettura: ['Continua', ''], gara: ['Continua', ''] };
// Con una carta nuova si può aprire subito il mazzo giusto e sistemarlo gratis.
const sistema = (p, x) => { const [k, f] = { abilita: ['onirux', ['onirux']], topic: ['repertorio', ['mazzo', 'repertorio']], mosse: ['arsenale', ['mazzo', 'arsenale']] }[x.t] || []; return k && p.liberi?.[x.t === 'abilita' ? 'conscio' : 'guizzo'] && p[k].length ? `<button class="bt piano" data-visto data-poi='${JSON.stringify(f)}'>${x.t === 'abilita' ? 'Sistema mano e Onirux' : 'Sistema il Guizzo'}, gratis</button>` : ''; };
// Poche parole su un soggetto, dai dati della sua carta, per sapere di che cosa si parla.
function contesto({ codice: k, nome }) {
  const { db } = T, con = (s, f) => { const r = db[s].find(x => s === 'Condizioni' ? x.Istinto === k : s === 'Entità' ? M.codiceDi(db, x.Nome, s) === k : x.Nome === nome); return r && f(r); }, n = x => x.replace(/ #\d\d/, '');
  const t = { L: () => con('Biomi', r => r.Descrizione), E: () => con('Entità', r => r.Descrizione || `Un abitante della Nespula, ${r.Tratti.toLowerCase().replace(' · ', ' e ')}.`), S: () => con('Condizioni', r => `${r.Nome}. ${r.Effetto}`),
    R: () => { const r = M.datiRisorsa(db, k); return `Risorsa di Famiglia ${r.Famiglia}, ${r['Rarità'].toLowerCase()}. Dove si trova: ${r.Nota}.`; }, C: () => `Una comunità. I suoi edifici: ${db.Edifici.filter(e => e['Comunità'] === nome).map(e => e.Nome).join(', ')}.`,
    A: () => con('Oggetti', r => `${r.Categoria}. ${r['Effetto 1']}`) || con('Banchi', r => `Banco da lavoro, ${r.Tipo}. Qui si creano ${r['Cosa ci si crea'][0].toLowerCase() + r['Cosa ci si crea'].slice(1)}.`), O: () => `Un ostacolo. Si trova tra ${db.Collegamenti.filter(c => c.Intralcio.includes(k)).map(c => `${n(c.Da)} e ${n(c.A)}`).join(', tra ')}.`,
    K: () => { const r = db.Aspirazioni.findLast(a => a.Premio.includes(`«${nome}»`)); return r && `Un Arcano. ${r['Obiettivo (fronte)']}`; } }[k[0]]?.();
  return t ? `<p class="contesto">${esc(t.split(/(?<=[.»]) /).slice(0, 3).join(' '))}</p>` : '';
}
function foglioNuova(p) {
  const x = p.nuove[0]; let testo = DOVE[x.t][0], h;
  if (x.t === 'lettura') h = `<div class="sub">${esc(T.db.avventura.passi[x.n].titolo)}</div>${lettura(T.db.avventura.passi[x.n].letture[x.i])}`;
  else if (x.t === 'gara') h = `<h2>${x.vince ? 'Hai vinto la gara' : 'La gara è finita'}</h2><table class="conto">${x.righe.map((r, i) => `<tr class="${i ? '' : 'tot'}"><td><b>${esc(r.nome)}</b><br><small>${r.si ? r.voci.map(([n, t]) => `${esc(t)} ${n < 0 ? '−' + -n : '+' + n}`).join(', ') : 'Non ha presentato il piatto agli Orti'}</small></td><td>${r.si ? r.tot : '—'}</td></tr>`).join('')}</table>${x.vince ? '<p>Guadagni 3 Reputazione e la Ricetta del Bulbo al Tepore.</p>' : x.si ? '<p>Guadagni 1 Reputazione.</p>' : ''}`;
  else if (x.t === 'topic') {
    const t = [...p.guizzo, ...p.repertorio].find(k => k?.id === x.id); if (!t) h = '';
    else h = `<h2>Nuovo Topic</h2><div class="aperta">${carta('topic', t)}<div>${contesto(t)}<label for="frase"><b>Con quale frase ne parleresti?</b></label><p class="sub">Diventa il titolo della carta e la leggi quando conversi. Per esempio «Hai mai appoggiato la mano a una radice che trema?»</p><textarea id="frase" maxlength="70" rows="2" placeholder="La tua frase">${esc(t.titolo || '')}</textarea></div></div>`;
  } else { if (x.fatta) testo = 'Riscuoti'; h = `<h2>${x.fatta ? 'Aspirazione completata' : { abilita: 'Nuova Abilità', mosse: 'Nuova Mossa', aspirazioni: 'Nuova Aspirazione', oggetti: 'Nuovo oggetto' }[x.t]}</h2>${x.t === 'aspirazioni' ? `<div class="cartona larga">${foto(x.fatta ? 'premi' : 'aspirazioni', x.nome)}</div>` : carta(x.t, x.nome)}${x.t === 'aspirazioni' ? `<p>${esc(x.fatta ? '' : T.db.avventura.serve[x.nome] || '')}</p>` + spunte(M.compitiAsp(T.db, p, x.nome)) : ''}${x.dove === 'onirux' ? "<p>La mano è piena, quindi va nell'Onirux.</p>" : ''}`; if (x.dove === 'onirux') testo = "Mettila nell'Onirux"; }
  return `<div class="fg nuova ${x.fatta ? 'festa' : ''} t-${x.t}" role="dialog" aria-modal="true">${h}<button class="bt oro" data-visto ${G('visto')}>${testo}</button>${sistema(p, x)}</div>`;
}
// La conversazione si vede: la tua frase, l'Entità che reagisce e i Topic che si riempiono.
const REAGISCE = { AK: 'Ti ascolta.', KA: 'Si irrita.', AKA: 'Si interessa e risponde.' };
function dialogo(p, v) {
  const e = p.entita.find(x => x.id === v.per.ent), topici = p.guizzo.filter(t => t?.t === 'topic'); if (!e) return '';
  const testo = abil(v.carta)['Esito ' + v.esito] || '', n = v.fallita || e.ostile ? 0 : +(testo.match(/(\d) Nozion/)?.[1] || 0), tutti = /su ogni Topic/.test(testo);
  return `<div class="dialogo ${v.fallita ? 'male' : v.esito}"><p class="dico">${esc(topici[0]?.titolo || topici[0]?.nome || '')}</p><div class="risponde"><span class="busto">${ritratto(e.nome)}</span><p class="dopo">${v.fallita ? 'Non ti capisce.' : e.ostile ? 'È ostile, provi a calmarla.' : REAGISCE[v.esito]}</p></div>
    <div class="impari dopo">${topici.map((t, i) => { const serve = Math.max(...M.rametto(T.db, p, t).filter(r => !r.presa).map(r => +r.noz || 0), t.noz + n, 3), piu = tutti || (topici.length < 2 && i === 0) ? n : 0; return `<div><b>${esc(t.nome)}</b><span>${Array.from({ length: Math.min(8, serve) }, (_, k) => `<i class="${k < t.noz ? 'su' : k < t.noz + piu ? 'nuova-n' : ''}" style="--d:${.7 + (k - t.noz) * .15}s"></i>`).join('')}</span></div>`; }).join('')}${n && !tutti && topici.length > 1 ? `<p>${n} Nozion${n > 1 ? 'i' : 'e'} da mettere dove vuoi</p>` : ''}</div></div>`;
}
function foglioProva(p) {
  const v = p.prova, r = abil(v.carta), nuovo = v.n + '.' + (v.cdp || '') !== T.ui.prova; T.ui.prova = v.n + '.' + (v.cdp || ''); const d = Math.abs(v.ak - v.ka), ok = !v.fallita, imp = v.per.t === 'impara', gira = nuovo ? 'gira' : '';
  const esito = imp ? (v.esito === 'KA' ? 'Non impari. Riprova quando insegna di nuovo.' : `Impari ${nomeVoce(v.per.voce)}.`) : v.per.ent === 'lontane' ? 'Le Entità a distanza 3 che scegli lasciano la tua area.' : r['Esito ' + v.esito], costo = imp ? '' : r['Conseguenza ' + v.esito], colma = v.esito !== 'AKA' && p.extra + p.energeni >= d, cx = Math.min(d, p.extra);
  return `<div class="fg lancio ${nuovo ? 'fresco' : ''}" role="dialog" aria-modal="true"><h2>${icCat(r.Categoria)} ${v.carta}</h2>${v.per.t === 'conversa' ? dialogo(p, v) : ''}<div class="dadi"><div class="${v.esito !== 'KA' ? 'vince' : ''}">${dado(+v.dadi[0].slice(1), v.ak, gira + ' ak')}<small>AK</small></div><div class="${v.esito !== 'AK' ? 'vince' : ''}">${dado(+v.dadi[1].slice(1), v.ka, gira + ' ka')}<small>KA</small></div></div>
  <div class="dopo"><p class="esito ${ok ? v.esito : 'male'}">${ok ? `${ic(v.esito.toLowerCase())} ${v.esito}` : 'Non riesce'}</p><p>${esc(ok ? esito : v.fallita + '. Paghi 1 Energeno.')}</p>${ok && costo ? `<p class="costo">Costo <b>${esc(costo)}</b></p>` : ''}${v.cd ? `<p class="cd giu">${ic('cd-meno')} AKA rilanciato</p>` : ''}
  ${v.cdPiu && !v.cdp ? `<div class="cd su brilla">${ic('cd-piu')} <span>${esc(v.cdPiu)}</span>${bt('Rilancia AK', { t: 'rilancia', dado: 'ak' }, 'ak')}${bt('Rilancia KA', { t: 'rilancia', dado: 'ka' }, 'ka')}</div>` : ''}
  ${colma ? `<button class="bt colma" ${A({ t: 'colmare' })} ${G('colma')}>${'<i class="cr x"></i>'.repeat(cx) + '<i class="cr e"></i>'.repeat(d - cx)} Colma e fai AKA</button>` : ''}${bt('Continua', { t: 'accetta' }, 'oro', false, 'accetta')}${v.cdPiu || v.cdp ? '' : `<details><summary>Un effetto ti dà CD+?</summary>${bt('Rilancia AK', { t: 'rilancia', dado: 'ak' }, 'ak')}${bt('Rilancia KA', { t: 'rilancia', dado: 'ka' }, 'ka')}</details>`}</div></div>`;
}
function foglioScelta(p) {
  const s = p.scelta; if (s.t === 'distanza') return `<div class="fg lancio" role="dialog" aria-modal="true"><h2>${s.tra?.join() === '1,3' ? 'Vicino o lontano?' : 'A che distanza ti fermi?'}</h2>${(s.tra || [1, 2, 3]).map(n => bt(`${n} · ${LONTANO[n]}`, { t: 'scegli', n })).join('')}</div>`;
  if (s.t === 'posto') return `<div class="fg lancio posto" role="dialog" aria-modal="true"><h2>I posti sono pieni</h2><p>Hai raccolto</p><div class="token grande">${foto('risorse', s.codice, '')}</div><p><b>${esc(T.db.Rametti.find(r => r.Codice === s.codice)?.Topic || s.codice)}</b>, ${s.n} unità</p><p>Quale risorsa lasci per farle posto?</p><div class="cambi">${p.risorse.map(r => `<button ${A({ t: 'scegli', via: r.codice })}><span class="token">${foto('risorse', r.codice, '')}</span><b>${esc(r.nome)}</b><small>${r.n} unità</small></button>`).join('')}</div>${bt('Non la prendo', { t: 'scegli', cosa: 'basta' }, 'piano')}</div>`;
  if (s.t === 'congeda') return `<div class="fg lancio" role="dialog" aria-modal="true"><h2>Chi lascia l'area?</h2>${p.entita.filter(e => s.ent.includes(e.id)).map(e => bt(esc(e.nome), { t: 'scegli', ent: e.id })).join('')}${bt('Tutte', { t: 'scegli', cosa: 'tutte' }, 'oro')}${bt('Basta così', { t: 'scegli', cosa: 'basta' }, 'piano')}</div>`;
  if (s.t === 'stile') return `<div class="fg lancio" role="dialog" aria-modal="true"><h2>Quale effetto vuoi?</h2>${s.opz.map((o, n) => bt(esc(o), { t: 'scegli', n })).join('')}</div>`;
  if (s.posa) { const t = p.repertorio.find(x => x.id === s.posa); return `<div class="fg lancio" role="dialog" aria-modal="true">${nuvola(soggetto(s.codice, t?.nome || ''))}<h2>Dove metti ${esc(t?.nome || s.codice)}?</h2><p>Il Guizzo è pieno. ${s.n > 0 ? 'Le Nozioni vanno solo sui Topic nel Guizzo: se lo metti lì puoi prendere anche la Nozione.' : 'Nel Guizzo può ricevere Nozioni.'}</p><div class="prese">${[0, 1].map(i => bt(`${ic(p.guizzo[i]?.t === 'mossa' ? 'dx-mossa' : 'dx-topic')}Nel Guizzo, al posto di «${esc(p.guizzo[i]?.titolo || p.guizzo[i]?.nome || '')}»`, { t: 'scegli', cosa: 'guizzo', i }, 'oro')).join('')}${bt('Nel Repertorio', { t: 'scegli', cosa: 'repertorio' }, 'piano')}</div></div>`; }
  const ha = [...p.guizzo, ...p.repertorio].some(t => t?.codice === s.codice), qui = M.nelGuizzo(p, s.codice), ist = T.db['Abilità'].find(a => a.Tipo === 'Istinto' && a.Codice === s.codice);
  return `<div class="fg lancio" role="dialog" aria-modal="true">${nuvola(soggetto(s.codice, M.codiciAttivi(T.db, p).find(c => c.codice === s.codice)?.da || ''))}<h2>${s.codice}: scegli ${s.n > 1 ? s.n + ' cose' : 'una cosa'}</h2><div class="prese">${bt(`${ic('dx-topic')}Il Topic`, { t: 'scegli', cosa: 'topic' }, 'oro', ha || s.fatte.includes('topic'))}${ist ? bt(`${ic('dx-abilita')}Istinto ${ist.Nome}`, { t: 'scegli', cosa: 'istinto' }, 'oro', [...p.mano, p.slot, ...p.onirux].includes(ist.Nome)) : ''}${bt(`${ic('nozione')}1 Nozione`, { t: 'scegli', cosa: 'nozione' }, 'oro', !qui || s.fatte.includes('nozione'))}</div>${ha && !qui ? '<p class="allarme">Il Topic è nel Repertorio. Le Nozioni vanno solo sui Topic nel Guizzo, quindi portalo lì prima di Interiorizzare di nuovo.</p>' : ''}${bt('Basta così', { t: 'scegli', cosa: 'basta' }, 'piano')}</div>`;
}
function foglioColpi(c) {
  const righe = (c.conto || []).map(([n, t]) => `<tr><td>${esc(t)}</td><td>${n < 0 ? '−' + -n : '+' + n}</td></tr>`).join('');
  if (c.difesa) return `<div class="fg lancio fresco" role="dialog" aria-modal="true"><h2>Ti difendi con ${c.mossa}</h2><div class="colpi">${c.dadi.map((d, i) => `<span class="${c.esiti[i] === 'para' ? 'faccia' : c.esiti[i] === 'costo' ? 'costo' : 'fermo'}">${dado(6, d, 'gira')}<small>${{ para: 'para', costo: '−1 En.' }[c.esiti[i]] || 'niente'}</small></span>`).join('')}</div><div class="dopo"><p class="sub">Para ogni dado che copre una faccia della Mossa: ${esc(c.facce)}. Gli altri da 1 a 4 costano 1 Energeno.</p><table class="conto">${righe}<tr class="tot"><td>Danni che puoi fermare</td><td>${c.danni}</td></tr></table>${c.completa ? '<p>La Mossa è completa.</p>' : ''}<p>I dadi restano sulla carta fino al tuo prossimo turno.</p>${c.coperte && /, nel turno dopo$/.test(T.db.trova('Mosse', c.mossa).Incastro) ? `<p>Nel prossimo turno puoi contrattaccare con ${T.db.trova('Mosse', c.mossa).Incastro.split(',')[0]}.</p>` : ''}<button class="bt oro" data-colpi>Continua</button></div></div>`;
  return `<div class="fg lancio fresco" role="dialog" aria-modal="true"><h2>${c.mossa} su ${c.nome}</h2><div class="colpi">${c.dadi.map((d, i) => `<span class="${c.esiti[i]}">${dado(6, d, 'gira')}<small>${{ faccia: '+1 danno', fermo: 'fermato', costo: '−1 En.', nero: 'soglia −1', sei: 'effetto' }[c.esiti[i]]}</small></span>`).join('')}</div><div class="dopo"><p class="sub">Fa danno ogni dado che copre una faccia della Mossa: ${esc(c.facce)}. Gli altri da 1 a 4 costano 1 Energeno. Il 5 abbassa di 1 la soglia di fuga, il 6 attiva l'effetto.</p><table class="conto">${righe}<tr class="tot"><td>Danni di questo attacco</td><td>${c.danni}</td></tr></table><p>${c.nome} ha ${c.tot} danni in tutto. La sua soglia di fuga è ${c.nero}.</p>${c.esito ? `<p><b>${esc(c.esito)}</b></p>` : ''}<button class="bt oro" data-colpi>Continua</button></div></div>`;
}
let foglioUguale;
export function disegnaFoglio() {
  const { S, ui } = T, p = visto(), mio = p.id === T.io, box = $('#foglio'), chiave = JSON.stringify(ui.foglio), scr = box.dataset.k === chiave ? box.querySelector('.fg')?.scrollTop : 0; let h = '', gira = false, k;
  const nu = p.nuove[0];
  if (mio && p.prova) k = `prova ${p.prova.n} ${p.prova.cdp || ''} ${p.prova.colmata} ${p.extra} ${p.energeni}`;
  else if (mio && p.colpi && p.colpi.n > ui.colpi) k = 'colpi ' + p.colpi.n;
  else if (mio && p.scelta && p.scelta.t !== 'zona') k = 'scelta ' + JSON.stringify(p.scelta);
  else if (mio && nu) k = 'nuova ' + JSON.stringify(nu) + p.nuove.length;
  if (k) {
    if (box.dataset.k === k && box.innerHTML) return guida(); // la stessa carta o lo stesso lancio resta com'è, anche se gli altri giocano
    if (k[0] === 'p') { h = foglioProva(p); gira = true; } else if (k[0] === 'c') { h = foglioColpi(p.colpi); gira = true; } else h = k[0] === 's' ? foglioScelta(p) : foglioNuova(p);
  } else if (ui.foglio && !p.scelta) {
    const f = FOGLI[ui.foglio[0]]?.(p, ...ui.foglio.slice(1)), stesso = box.dataset.k === chiave && box.innerHTML;
    if (stesso && f === foglioUguale) return guida();
    if (f) h = `<div class="fg ${stesso ? '' : 'su'} f-${ui.foglio[0]}" role="dialog" aria-modal="true">${f}</div>`; else ui.foglio = null;
    foglioUguale = f;
  }
  box.innerHTML = h; box.dataset.k = h ? k || chiave : '';
  if (!mio) box.querySelectorAll('[data-a]').forEach(x => x.remove());
  if (scr) box.querySelector('.fg').scrollTop = scr;
  if (gira) rotola(box);
  const gal = box.querySelector('.galleria'); if (gal) { gal.scrollLeft = (ui.carta || 0) * gal.clientWidth; quale(); }
  guida();
}

/* ---------- guida: un banner alla volta, il resto si oscura ---------- */

let attesa;
const spegni = () => document.querySelectorAll('.davanti').forEach(x => x.classList.remove('davanti'));
export function guida() {
  const velo = $('#velo'), ban = $('#banner'), { ui } = T; const via = () => { spegni(); velo.hidden = ban.hidden = $('#anello').hidden = true; ui.guida = null; }; clearTimeout(attesa);
  if (!T.S || inScena || (ui.senzaGuida && !ui.segue) || ui.vista || (io().nuove.length && !io().prova && !io().scelta)) return via(); // le carte nuove aspettano la fine della scelta
  const foglio = $('#foglio').innerHTML ? $('#foglio') : null, dove = foglio || document;
  for (const g of ui.senzaGuida ? [] : M.guida(T.db, io())) {
    if (ui.viste.has(g.k)) continue;
    const solo = g.dove[0] === '=', nome = g.dove.replace('=', ''), el = nome ? dove.querySelector(`[data-g="${CSS.escape(nome)}"]`) : null;
    if (nome ? !el || el.disabled : foglio) continue; // l'elemento non c'è ancora: il banner aspetta
    if (ui.guida?.k === g.k && ui.guida.el === el && !ban.hidden) return; // è già lì
    // durante un lancio il banner aspetta che i dadi si fermino
    if (foglio?.querySelector('.fresco') && !ui.fermi) { attesa = setTimeout(() => { ui.fermi = true; guida(); ui.fermi = false; }, calmo() ? 0 : 950); return via(); }
    spegni(); ui.guida = { ...g, solo: solo || !nome, el }; if (el) el.classList.add('davanti');
    ban.innerHTML = `<p>${esc(g.testo)}</p><div>${g.voce ? lib(g.voce) : ''}${solo || !nome ? '<button class="bt oro" data-capito>Ho capito</button>' : '<span class="dito">Tocca l\'elemento illuminato</span>'}<button class="salta" data-guida>Spegni la guida</button></div>`;
    el?.scrollIntoView({ block: 'nearest', inline: 'center' }); ban.hidden = velo.hidden = false; ban.className = ''; $('#anello').hidden = !el; segue(''); return;
  }
  const h = ui.segue && prossimo(T.db, io(), ui.segue), t = h && !M.usata(T.db, io(), h.a) && indica(h, dove, foglio); if (!t) return via();
  const k = 'segui ' + h.compito + t.testo; if (ui.guida?.k === k && ui.guida.el === t.el && !ban.hidden) return;
  if (foglio?.querySelector('.fresco') && !ui.fermi) { attesa = setTimeout(() => { ui.fermi = true; guida(); ui.fermi = false; }, calmo() ? 0 : 950); return via(); }
  spegni(); t.el.classList.add('davanti'); ui.guida = { k, solo: true, el: t.el }; // senza velo: si può sempre fare altro
  ban.className = 'lieve'; ban.innerHTML = `<small>${esc(h.compito)}</small><p>${esc(t.testo)}</p><button class="salta" data-segui="">Spegni</button>`;
  t.el.scrollIntoView({ block: 'nearest', inline: 'center' }); velo.hidden = true; ban.hidden = $('#anello').hidden = false; segue('');
}
// L'ultimo tocco del suggerimento che adesso si può fare. In una scheda che non c'entra si indica come chiuderla, tranne in quelle da leggere.
function indica(h, dove, foglio) {
  const uno = q => [...dove.querySelectorAll(q)].find(e => !e.disabled), at = (k, v) => `[data-${k}="${CSS.escape(v)}"]`;
  for (const x of h.passi.toReversed()) {
    if (x.tenendo ? x.tenendo !== T.ui.presa : x.presa && T.ui.presa) continue;
    if (x.conExtra >= 0 && x.conExtra !== (T.ui.extra || 0)) continue;
    const el = uno(x.f ? at('f', JSON.stringify(x.f)) : x.a ? at('a', JSON.stringify(x.a)) : x.g ? at('g', x.g) : x.mossa >= 0 ? at('mossa', String(x.mossa)) : x.extra ? at('extra', String(x.extra)) : at('presa', x.presa)); if (el) return { el, testo: x.testo };
  }
  if (!foglio || ['passo', 'segui', 'cambio', 'libro', 'menu', 'musica', 'invita', 'topic', 'frase', 'ambiente', 'bioma', 'ricette'].includes(T.ui.foglio?.[0])) return null;
  const el = uno('[data-colpi]') || uno('[data-chiudi]'); return el && { el, testo: 'colpi' in el.dataset ? 'Tocca «Continua».' : 'Chiudi questa scheda.' };
}
export function colloca() {
  const g = T.ui.guida, ban = $('#banner'), velo = $('#velo'); if (!g || ban.hidden) return;
  const W = innerWidth, H = innerHeight, b = ban.offsetHeight; if (!g.el) { velo.style.clipPath = 'none'; ban.style.top = Math.max(12, H * .4 - b / 2) + 'px'; return; }
  const buco = g.el.closest('.lancio') || g.el, a = g.el.getBoundingClientRect(), r = buco.getBoundingClientRect(), x = r.left - 6, y = r.top - 6, X = r.right + 6, Y = r.bottom + 6;
  velo.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0ZM${x} ${y}V${Y}H${X}V${y}Z")`; Object.assign($('#anello').style, { left: a.left - 6 + 'px', top: a.top - 6 + 'px', width: a.width + 12 + 'px', height: a.height + 12 + 'px' });
  const sotto = Y + b + 14 < H; ban.style.top = (sotto && (buco !== g.el || y < b + 24) ? Y + 14 : y > b + 24 ? y - b - 14 : buco !== g.el ? 8 : Math.max(8, H - b - 8)) + 'px';
}
// L'elemento può spostarsi dopo il disegno (immagini che si caricano, fogli che scorrono, barra del telefono): banner e buco lo seguono.
function segue(prima) {
  const g = T.ui.guida; if (!g || $('#banner').hidden) return;
  const r = g.el?.getBoundingClientRect(), ora = [innerWidth, innerHeight, $('#banner').offsetHeight, ...(r ? [r.left, r.top, r.width, r.height] : [])].map(Math.round).join();
  if (ora !== prima) { const f = g.el?.closest('.fg')?.getBoundingClientRect(); if (r && (r.top < 0 || r.bottom > Math.min(innerHeight, f?.bottom ?? innerHeight))) g.el.scrollIntoView({ block: 'nearest' }); colloca(); }
  if (r) requestAnimationFrame(() => T.ui.guida === g && segue(ora));
}
addEventListener('resize', colloca); document.addEventListener('scroll', colloca, true);
