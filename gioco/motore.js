// @ts-nocheck: JavaScript senza tipi, perché il gioco non si compila
// Regole del tavolo. Nessun nome di carta o numero scritto qui: carte e testi stanno in dati/ e avventure/.
// Il motore applica costi, dadi e Condizioni. Quello che non riconosce lo mostra come testo, e si sistema a mano con «ritocca».

export const POLI = ['D4', 'D6', 'D8', 'D10', 'D12'];
export const ZONE = { v: 'Zona Variante', i: 'Zona Impervia', s: 'Zona di Sosta' };
let caso = Math.random;
export const usaCaso = f => { caso = f; };
const tira = n => 1 + Math.floor(caso() * n);
const facce = d => +d.slice(1);
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const num = s => +String(s).replace('−', '-');

/* ---------- dati ---------- */

export function leggiTabelle(md, schede = {}) {
  let righe = null, testa = null;
  for (const l of md.split('\n')) {
    const t = l.match(/^## (?:Scheda · )?(.+)/);
    if (t) { righe = l.includes('Scheda ·') ? (schede[t[1].trim()] ||= []) : null; testa = null; continue; }
    if (!righe || !l.startsWith('|')) continue;
    const c = l.trim().slice(1, -1).split(/(?<!\\)\|/).map(x => x.trim().replace(/\\\|/g, '|'));
    if (!testa) testa = c;
    else if (!/^-+$/.test(c[0])) righe.push(Object.fromEntries(testa.map((k, i) => [k, c[i] ?? ''])));
  }
  return schede;
}

export function leggiAvventura(md) {
  const a = { titolo: '', partenza: '#00', ingresso: 0, dote: null, rep: 0, tutti: false, gara: '', insegna: {}, aspirazioni: {}, serve: {}, passi: [], meccaniche: [] };
  let p = null, sez = null;
  const fatti = t => t.split('|').map(x => { const [se, testo] = x.split(' = '); return { se: se.trim(), testo: (testo || se).trim(), come: [] }; });
  for (const l of md.split('\n')) {
    let m;
    if ((m = l.match(/^# (.+)/))) a.titolo = m[1];
    else if (/^## Meccaniche/.test(l)) { p = { guida: a.meccaniche }; sez = null; }
    else if ((m = l.match(/^## Aspirazione · (.+)/))) { p = { compiti: a.aspirazioni[m[1]] = [], nome: m[1] }; sez = p.compiti; }
    else if ((m = l.match(/^Serve a: (.+)/)) && p?.nome) a.serve[p.nome] = m[1];
    else if ((m = l.match(/^## (.+)/))) { a.passi.push(p = { titolo: m[1], prendi: [], letture: [], compiti: [], guida: [], dadi: [] }); sez = null; }
    else if ((m = l.match(/^### (Lettura .+?)(?: \[(.+)\])?$/))) p.letture.push(sez = { titolo: m[1], se: m[2] || '', testo: '' });
    else if ((m = l.match(/^### (.+)/))) sez = p[m[1].toLowerCase()];
    else if ((m = l.match(/^Partenza: (.+)/))) a.partenza = m[1].trim();
    else if ((m = l.match(/^Ingresso dal passo: (\d+)/))) a.ingresso = m[1] - 1;
    else if ((m = l.match(/^Dote: (.+)/))) (a.dote ||= []).push(...m[1].split('|').map(leggiVoce)); // carte con cui si comincia un tutorial avanzato
    else if ((m = l.match(/^Reputazione: (\d)/))) a.rep = +m[1];
    else if (/^Luoghi: tutti/.test(l)) a.tutti = true;
    else if ((m = l.match(/^Gara: (.+)/))) a.gara = m[1].trim();
    else if ((m = l.match(/^Insegna (.+?): (.+)/))) a.insegna[m[1]] = m[2].split('|').map(leggiVoce);
    else if (p && !sez && (m = l.match(/^Prendi: (.+)/))) p.prendi = m[1].split('|').map(leggiVoce);
    else if (sez && !Array.isArray(sez)) sez.testo += l + '\n';
    else if (sez && sez === p.compiti && (m = l.match(/^ {2}- (.+)/))) sez.at(-1).come.push(m[1]);
    else if (sez && l.startsWith('- ')) {
      if (sez === p.compiti) sez.push(...fatti(l.slice(2)));
      else if (sez === p.dadi) { m = l.match(/^- (.+?): (.+?)(?: \| (una volta, )?(.+))?$/); sez.push({ cosa: m[1], valore: m[2], una: !!m[3] || !m[4], se: m[4] || '' }); }
      else { m = l.match(/^- \[(.*?)\] (?:\{(.+?)\} )?(.+?)(?: §(\S+))?$/); sez.push({ se: m[1], dove: m[2] || '', testo: m[3], voce: m[4] || '' }); }
    }
  }
  return a;
}
// «Abilità Percorrere», «Topic Radice Profonda L01 (sempre)», «Entità Quercis [amb #01]»
function leggiVoce(s) {
  const m = s.trim().match(/^(\S+) (.+?)(?: ([A-Z]\d\d))?( \(sempre\))?(?: \[(.+)\])?$/);
  return { tipo: m[1], nome: m[2], codice: m[3] || '', sempre: !!m[4], se: m[5] || '' };
}

export function preparaDb(schede, avventura) {
  const db = { ...schede, avventura };
  if (schede.Ambienti && !avventura.tutti) db.Ambienti = schede.Ambienti.filter(a => a._Base === 'SI'); // il tutorial base non mostra i luoghi segreti
  db.trova = (scheda, nome) => (db[scheda] || []).find(r => r.Nome === nome);
  db.amb = n => db.Ambienti.find(a => a.Numero === n);
  return db;
}
// Primo problema che renderebbe il gioco inutilizzabile, detto con scheda e riga.
export function controllaDb(db) {
  const e = [];
  for (const [s, c] of Object.entries({ 'Abilità': 'Esito AK', Mosse: 'Facce', Condizioni: 'Faccia', 'Aspirazioni': 'Premio', 'Entità': 'Dado', Biomi: 'Variante 1', Territorio: 'Slot 1', Ciclo: 'Fase', Ambienti: 'Zona Variante', Edifici: 'Fascia 1', Rametti: 'Codice', Collegamenti: 'Intralcio', Oggetti: 'Categoria', Scambi: 'Premio' }))
    if (!db[s]?.length) e.push(`Manca la scheda ${s}.`);
    else if (!(c in db[s][0])) e.push(`Scheda ${s}: manca la colonna «${c}».`);
  if (e.length) return e;
  for (const a of db.Ambienti) for (const z of ['Zona Variante', 'Zona Impervia'])
    if (!db.trova('Biomi', biomaDi(db, a.Numero, z))) e.push(`Ambienti, ${a.Nome}, ${z}: il bioma non è nella scheda Biomi.`);
  for (const c of db.Condizioni) if (c['Altra faccia'] && !db.trova('Condizioni', c['Altra faccia'])) e.push(`Condizioni, ${c.Nome}: l'altra faccia non esiste.`);
  if (!db.amb(db.avventura.partenza)) e.push('Avventura: la partenza non è nella scheda Ambienti.');
  return e;
}

const nelRange = (r, n) => { const [a, b = a] = r.split(/[–-]/).map(Number); return n >= a && n <= b; };
export function fascia(riga, pre, n) {
  for (let i = 1; i <= 4; i++) if (riga[`${pre} ${i} range`] && nelRange(riga[`${pre} ${i} range`], n)) return { i, testo: riga[`${pre} ${i}`] };
  return null;
}
export const biomaDi = (db, amb, zona) => db.amb(amb)[zona].match(/E20 su ([^,]+),/)?.[1];
export const bioma = (db, p) => p.edificio ? null : biomaDi(db, p.amb, p.zona === 'i' ? 'Zona Impervia' : 'Zona Variante');

export function uscite(db, amb) {
  const n = s => s.match(/#\d\d/)[0], out = [];
  for (const c of db.Collegamenti) {
    if (![n(c.Da), n(c.A)].every(x => db.amb(x)) || c.Intralcio.startsWith('Passaggio segreto')) continue; // shortcut: la vena cava non si percorre, serve quando ci sarà il finale
    const ost = c.Intralcio === '—' ? null : { nome: c.Intralcio.match(/^(.+?)(?: O\d\d|$)/)[1], codice: c.Intralcio.match(/O\d\d/)?.[0] || '' };
    if (n(c.Da) === amb) out.push({ a: n(c.A), ost });
    else if (n(c.A) === amb) out.push({ a: n(c.Da), ost: ost?.nome === 'Parete Viva' ? ost : null }); // gli altri ostacoli si scendono con Percorrere
  }
  return out;
}
export const edifici = (db, amb) => db.Edifici.filter(e => e.Ambiente.includes(amb));

// Codice di un soggetto dal suo nome. shortcut: Entità al singolare e Topic al plurale si abbinano sulle prime 4 lettere, serve una colonna Codice nella scheda Entità se due nomi cominciano uguale.
export function codiceDi(db, nome, categoria) {
  const r = db.Rametti.filter(x => !categoria || x.Categoria === categoria);
  return (r.find(x => x.Topic === nome) || r.find(x => x.Topic.slice(0, 4) === nome.slice(0, 4)))?.Codice || '';
}
const nomeTopic = (db, cod) => db.Rametti.find(r => r.Codice === cod)?.Topic || cod;
const istintoDi = (db, cod) => db['Abilità'].find(a => a.Tipo === 'Istinto' && a.Codice === cod);
export const abilitaOstacolo = (db, p, ost) => tutte(p).find(n => db.trova('Abilità', n)?.Effetto.includes(`ostacolo ${ost.nome}`));
export const datiRisorsa = (db, cod) => db['Abilità'].find(a => a.Tipo === 'Raccolta' && a.Codice === cod);

// I Banchi che si possono usare qui: quelli dell'edificio, oppure in Zona di Sosta quelli dell'ambiente e il Focolare del Campo Base.
export const banchiQui = (db, p) => (db.Banchi || []).filter(b => p.edificio ? b.Dove.includes(p.edificio) : db.avventura.tutti && p.zona === 's' && (b.Dove.startsWith('Retro') || (b.Dove.includes(p.amb) && !db.Edifici.some(e => b.Dove.includes(e.Nome)))));

// Tutti i codici che il giocatore può interiorizzare adesso.
export function codiciAttivi(db, p) {
  const c = [], agg = (codice, da) => { if (codice && !c.some(x => x.codice === codice)) c.push({ codice, da }); };
  if (!p.edificio) agg(codiceDi(db, bioma(db, p), 'Luogo'), bioma(db, p));
  for (const b of banchiQui(db, p)) agg(codiceDi(db, b.Nome), b.Nome);
  if (p.edificio && db.avventura.tutti) { const c = db.trova('Edifici', p.edificio)['Comunità']; agg(codiceDi(db, c, 'Comunità'), c); }
  if (p.zona === 'i') for (const u of uscite(db, p.amb)) if (u.ost) agg(u.ost.codice, u.ost.nome);
  for (const e of p.entita) if (e.dist < 3) agg(codiceDi(db, e.nome, 'Entità'), e.nome);
  for (const x of p.condizioni) agg(db.trova('Condizioni', x.nome).Istinto, x.nome);
  for (const r of p.risorse) agg(r.codice, r.nome);
  return c;
}

/* ---------- stato ---------- */

export const nuovaPartita = avventura => ({ v: 2, attesa: true, avventura, fase: 0, meteo: '', giro: 1, n: 1, giocatori: {}, ordine: [], diario: [] });
const COLORI = ['#4f8fc0', '#5f9a4a', '#9a6bb5', '#c4573f'];
const scrivi = (S, p, t) => { S.diario.push({ g: p?.id || '', t }); if (S.diario.length > 80) S.diario.shift(); };
const evento = (S, p, e) => { p.eventi.push({ ...e, k: S.n++ }); if (p.eventi.length > 12) p.eventi.shift(); }; // cose da animare
const nuova = (p, x) => p.nuove.push(x); // carte e Letture da mostrare in grande, una alla volta
const segna = (p, x) => { if (!p.segni.includes(x)) p.segni.push(x); };
const tutte = p => [...p.mano, ...(p.slot ? [p.slot] : [])];
export const spazioEn = p => Math.max(0, 8 - p.fatica - disagio(p));
const disagio = p => p.condizioni.find(c => c.nome === 'Disagio del Bordo')?.v || 0;
// Energeni nella seconda fila: gli Energeni riempiono le caselle dopo la Fatica.
export const secondaFila = p => Math.max(0, p.fatica + p.energeni - 4) - Math.max(0, p.fatica - 4);
export const esausto = p => p.fatica > 4 || p.sfinito;
export const postiRisorse = (db, p) => 2 + (num(db.trova('Oggetti', p.equip.Contenitore?.nome)?.['Effetto 1'].match(/\+(\d) token/)?.[1]) || 0);

function lanciaBilancia(p) {
  const d = n => n < 5 ? 0 : n < 7 ? 1 : n < 9 ? 2 : n < 11 ? 3 : 4;
  p.ak = d(tira(12)); p.ka = d(tira(12));
  if (p.ak === 4 && p.ka === 4) p.ka = 3;
}
function giocatore(S, id, nome, amb) {
  const p = { id, nome, colore: COLORI.find(c => !Object.values(S.giocatori).some(g => g.colore === c)), amb, zona: 'v', edificio: null, fase: 'inizio', passo: 0,
    energeni: 8, extra: 0, maxExtra: 0, fatica: 0, sfinito: false, ak: 0, ka: 0,
    mano: [], slot: null, guizzo: [null, null], repertorio: [], arsenale: [], onirux: [], equip: {}, aspir: [], fatte: [],
    condizioni: [], risorse: [], entita: [], e20: null, prova: null, scelta: null, incasso: false, noz: 0, rep: 0, doni: {}, insegna: null,
    azioni: 0, riordinato: false, riposo: 0, dormito: false, colpi: null, lavoro: null, bonus: 0, fasciaE: '',
    aperto: false, spunte: [], dati: [], usati: [], visti: [], segni: [], luoghi: [amb], nuove: [], eventi: [] };
  lanciaBilancia(p);
  return p;
}

const paga = (S, p, n = 1) => {
  for (; n > 0; n--) if (p.energeni) p.energeni--; else if (p.extra) p.extra--; else { scrivi(S, p, 'non ha più Energeni da pagare'); break; }
};
const recupera = (p, n) => { const a = Math.min(n, spazioEn(p) - p.energeni); if (a > 0) { p.energeni += a; n -= a; } if (n > 0) p.extra = Math.min(p.maxExtra, p.extra + n); };
const affatica = (S, p, n = 1) => {
  p.fatica = Math.min(8, p.fatica + n); p.energeni = Math.min(p.energeni, spazioEn(p));
  if (esausto(p)) { p.entita.forEach(e => e.dist = 3); scrivi(S, p, 'è Esausto: può solo riposare'); }
};
const sali = (p, k) => { const altro = k === 'ak' ? 'ka' : 'ak'; p[k] = p[k] === 4 || (p[k] === 3 && p[altro] === 4) ? 0 : p[k] + 1; };

/* ---------- Condizioni ---------- */

function subisci(S, db, p, chi, nome, val = 1) {
  const r = db.trova('Condizioni', nome); if (!r) return false;
  if (chi === p && nome === 'Disagio del Bordo' && p.equip.Attrezzo?.nome === 'Bastone da Sentinella') { scrivi(S, p, 'ignora Disagio del Bordo grazie al Bastone'); return false; }
  const cc = chi.condizioni, gia = cc.find(c => c.nome === nome || c.nome === r['Altra faccia']);
  if (gia) { gia.v += Math.max(1, val); if (r.Faccia === 'Nera') gia.nome = nome; }
  else {
    const nuova = { nome, v: Math.max(val, num(r['Parte da']) || 1), nuova: chi !== p || p.fase === 'azione' };
    if (cc.length < 2) cc.push(nuova);
    else if (r.Faccia !== 'Nera') { scrivi(S, p, `${nome} non entra: i due posti sono pieni`); return false; }
    else {
      const i = cc.findIndex(c => db.trova('Condizioni', c.nome).Faccia === 'Chiara');
      if (i < 0) { sfinisci(S, p, chi); return true; }
      cc[i] = nuova;
    }
  }
  scrivi(S, p, `${chi === p ? 'subisce' : chi.nome + ' subisce'} ${nome}`);
  oltre(S, db, p, chi); if (chi === p) p.energeni = Math.min(p.energeni, spazioEn(p));
  return true;
}
function sfinisci(S, p, chi) {
  if (chi !== p) { chi.esausta = true; return; }
  p.sfinito = true; p.entita.forEach(e => e.dist = 3); scrivi(S, p, 'è Esausto: può solo riposare');
}
function oltre(S, db, p, chi) {
  for (const c of chi.condizioni) if (c.v > 6) {
    const r = db.trova('Condizioni', c.nome), altra = db.trova('Condizioni', r['Altra faccia']);
    if (r.Faccia === 'Chiara' && !num(altra?.['Parte da'])) { c.nome = altra.Nome; c.v = 3; scrivi(S, p, `${r.Nome} diventa ${altra.Nome}`); }
    else { c.v = 6; if (r.Faccia === 'Nera') sfinisci(S, p, chi); }
  }
}
function frecce(S, db, p, chi) {
  const chemo = p.entita.some(e => db.trova('Entità', e.nome).Linguaggio === 'Chemosegno');
  for (const c of chi.condizioni) {
    if (c.nuova) { c.nuova = false; continue; }
    const r = db.trova('Condizioni', c.nome);
    let f = r.Freccia; if (/▼ se nell'area non c'è Chemosegno/.test(r.Effetto) && !chemo) f = '▼';
    c.v += f === '▲' ? 1 : f === '▼' ? -1 : 0;
  }
  chi.condizioni = chi.condizioni.filter(c => c.v > 0); oltre(S, db, p, chi);
}
// Rimuove una Lieve, stabilizza una Letale.
function curaCond(S, db, p, nome) {
  const c = p.condizioni.find(x => x.nome === nome); if (!c) return;
  const r = db.trova('Condizioni', nome);
  if (r.Faccia === 'Nera') { c.nome = r['Altra faccia']; scrivi(S, p, `stabilizza ${nome}`); }
  else { p.condizioni = p.condizioni.filter(x => x !== c); scrivi(S, p, `rimuove ${nome}`); }
}
const somma = (db, chi) => chi.condizioni.filter(c => c.nome !== 'Digestione').reduce((s, c) => s + c.v, 0);
const letale = (db, chi) => chi.condizioni.some(c => db.trova('Condizioni', c.nome).Faccia === 'Nera');
const effettoSu = (db, chi, re) => chi.condizioni.find(c => re.test(db.trova('Condizioni', c.nome).Effetto));

/* ---------- Entità ---------- */

function entra(S, db, p, nome, dist = 3, ostile = false) {
  const r = db.trova('Entità', nome);
  if (!r) return;
  if (r.Unica === 'SI' && p.entita.some(e => e.nome === nome)) return;
  if (p.entita.length > 2) { scrivi(S, p, `${nome} non può entrare: ci sono già 3 Entità`); subisci(S, db, p, p, 'Intrappolato'); return; }
  if (dist > 2 && /Entità entrano nell'area a distanza 2/.test(S.meteo)) dist = 2;
  const conf = [...p.guizzo, ...p.repertorio].some(t => t?.t === 'topic' && t.codice === codiceDi(db, nome, 'Entità') && t.con.some(c => c.startsWith('Confidenza')));
  p.entita.push({ id: 'e' + S.n++, nome, dist, paz: conf ? 8 : 6, ostile, danni: p.ferite?.[nome]?.danni || 0, nero: ostile ? facce(r.Dado) : 0, riga: 0, dado: 0, fugge: !!p.ferite?.[nome]?.fugge, esausta: false, condizioni: [], ultimo: '', sfida: /Sfidante/.test(r.Tratti) }); // uno Sfidante resta ferito tra uno scontro e l'altro
  scrivi(S, p, `${nome} entra nell'area`); evento(S, p, { t: 'entra', nome });
}
const via = (S, p, e, perche) => { if (e.sfida && !e.esausta) (p.ferite ||= {})[e.nome] = { danni: e.danni, fugge: e.fugge }; p.entita = p.entita.filter(x => x !== e); if (p.insegna?.id === e.id) p.insegna = null; scrivi(S, p, `${e.nome} lascia l'area${perche ? ': ' + perche : ''}`); evento(S, p, { t: 'via', nome: e.nome, perche: perche || '' }); };
const allontana = (S, p, e, n = 1, esce = false) => { if (e.dist === 3 && esce) via(S, p, e); else e.dist = Math.min(3, e.dist + n); };
const diventaOstile = (S, db, p, e) => { if (e.ostile) return; e.ostile = true; e.riga = 0; e.nero = e.fugge ? e.danni : facce(db.trova('Entità', e.nome).Dado); scrivi(S, p, `${e.nome} diventa ostile`); };
function pazienza(S, db, p, e, d) {
  e.paz = lim(e.paz + d, 0, 11);
  if (e.paz === 0 && !e.ostile) e.ultimo === 'KA' ? diventaOstile(S, db, p, e) : via(S, p, e, 'ha finito la Pazienza');
}
// I dadi lasciati su una Mossa difensiva fermano i danni dei tipi scritti sulla carta. Se la Mossa è completa fermano anche la Condizione.
const para = (p, tipo) => p.difesa?.tipi.includes(tipo) ? p.difesa : null;
function danno(S, db, p, n, tipo = '') {
  const d = para(p, tipo), f = d ? Math.min(n, d.resta) : 0; if (f) { d.resta -= f; n -= f; scrivi(S, p, `${d.mossa} ferma ${f} danni`); evento(S, p, { t: 'para', n: f, mossa: d.mossa }); } if (n < 1) return;
  if (effettoSu(db, p, /subiscine 1 in più/)) n++;
  p.energeni = Math.max(0, p.energeni - n); affatica(S, p, n); scrivi(S, p, `subisce ${n} danni`); evento(S, p, { t: 'danno', n });
}
export function cella(db, e) {
  const [chi, azione, val, ...x] = db.trova('Entità', e.nome)[`${e.ostile ? 'Ostile' : 'Neutra'} ${e.riga}`].split(' · ');
  return { chi, azione, val: parseInt(val) || 0, alt: val || '', tipo: x.length > 1 ? x[0] : '', cat: x.at(-1)?.replace(/[[\]]/g, '') || '' };
}
function lanciaDado(db, p, e, r) {
  const voluto = forza(db, p, e.nome); e.dado = +voluto || tira(facce(r.Dado));
  if (voluto && !+voluto) { const i = [1, 2, 3, 4].find(i => r[`Neutra ${i}`].includes(`· ${voluto} ·`)); if (i) e.dado = +r[`Fascia ${i}`].match(/\d+/)[0]; }
}
function agisce(S, db, p, e) {
  const r = db.trova('Entità', e.nome);
  if (e.esausta) return;
  if (p.insegna?.id === e.id) p.insegna = null;
  if (e.fugge && !/Sfidante/.test(r.Tratti)) return allontana(S, p, e, 1, true); // uno Sfidante resta finché non è Esausto
  if (e.pronta) e.pronta = false; else lanciaDado(db, p, e, r);
  const mostra = (testo, cat = '') => evento(S, p, { t: 'ent', id: e.id, nome: e.nome, facce: facce(r.Dado), n: e.dado, testo, cat, ostile: e.ostile });
  if (somma(db, e) > e.dado) { mostra('Le Condizioni la fermano'); scrivi(S, p, `${e.nome} non agisce per le sue Condizioni`); e.riga = 0; return frecce(S, db, p, e); }
  e.riga = fasciaEnt(r, e.dado);
  const c = cella(db, e), a = c.azione; let m;
  scrivi(S, p, `${e.nome}, ${r.Dado}: ${e.dado}. ${a}${c.val ? ' ' + c.val : ''}`); mostra(a.replace(/ \([A-Z]\d\d\)/, '') + (c.val && !/\d/.test(a) ? ' ' + c.val : ''), c.cat);
  const ingaggiata = e.dist < 3, tocca = c.chi !== 'Chi lo ingaggia' || ingaggiata || e.ostile;
  if (effettoSu(db, e, new RegExp('Non puoi usare ' + c.cat))) scrivi(S, p, `${e.nome} è bloccata`);
  else if (e.ostile && c.cat === 'Contatto' && e.dist > 1) { e.dist--; scrivi(S, p, `${e.nome} è lontana e si avvicina`); }
  else if (/si allontana|si ritira/i.test(a)) allontana(S, p, e, 1, true);
  else if (tocca) {
    const colpo = /o 1 se ha dadi su una Mossa difensiva/.test(c.alt) && p.difesa ? 1 : c.val || 1, polpa = /^Ruba 1 unità di (\S+)\./.exec(a), preda = polpa && p.risorse.find(x => x.fam === polpa[1] && x.n > 0);
    if ((m = a.match(/^Danno (\d) e allontana di (\d)/))) { danno(S, db, p, +m[1], c.tipo); if (!para(p, c.tipo)?.fermo) allontana(S, p, e, +m[2]); }
    else if ((m = a.match(/^(\d) danni e (.+?) a (\d)/))) { const d = para(p, c.tipo); danno(S, db, p, +m[1], c.tipo); if (!d?.completa) subisci(S, db, p, p, m[2], +m[3]); }
    else if (preda) { preda.n--; p.risorse = p.risorse.filter(x => x.n > 0); scrivi(S, p, `perde 1 di ${preda.nome}`); }
    else if (/^Danno/.test(a) || polpa) danno(S, db, p, colpo, c.tipo);
    else if ((m = a.match(/^Allontana di (\d)/))) allontana(S, p, e, +m[1]);
    else if (/Recuperano? Energeni/.test(a)) recupera(p, c.val);
    else if (/^Riduce di 1/.test(a)) { if (p.condizioni[0]) { p.condizioni[0].v--; p.condizioni = p.condizioni.filter(x => x.v > 0); } }
    else if (/^Racconta/.test(a)) { if (p.guizzo.some(t => t?.t === 'topic')) nozioni(p, c.val); }
    else if (/^Insegna/.test(a)) { if (ingaggiata) p.insegna = { id: e.id, nome: e.nome }; }
    else if ((m = a.match(/entra 1 (\S+)( ostile)?/))) entra(S, db, p, m[1], 3, !!m[2]);
    else if (db.trova('Condizioni', a)) para(p, c.tipo)?.completa ? scrivi(S, p, `${p.difesa.mossa} ferma ${a}`) : subisci(S, db, p, p, a, c.val);
  }
  frecce(S, db, p, e);
}
const fasciaEnt = (r, n) => [1, 2, 3, 4].find(i => nelRange(r[`Fascia ${i}`], n));

/* ---------- E20 ---------- */

function applicaTesto(S, db, p, t) {
  let m;
  if (/entra|scende/i.test(t)) {
    const dist = /entra a distanza 1/.test(t) && !/Se hai/.test(t) ? 1 : 3;
    for (const e of db['Entità']) {
      if ((m = t.match(new RegExp(`(?:\\b(?:un|una)|entrano (\\d)) ${e.Nome.split(' ')[0].slice(0, -1)}`, 'i')))) for (let i = +(m[1] || 1); i > 0; i--) entra(S, db, p, e.Nome, dist, /già ostile/.test(t));
    }
    if (/mestiere dell'ambiente/.test(t) && (m = db.amb(p.amb)['Zona Variante'].match(/Mestiere dell'ambiente: ([^.]+)/))) entra(S, db, p, m[1]);
  }
  if (/La carta di Quercis si pone/.test(t)) entra(S, db, p, 'Quercis');
  if (/subisc/i.test(t) && !/per ogni Entità/.test(t)) for (const c of db.Condizioni) if ((m = t.match(new RegExp(`subisc(?:i|ono) ${c.Nome}(?: a (\\d))?`, 'i')))) subisci(S, db, p, p, c.Nome, +(m[1] || 1));
  if ((m = t.match(/Recupera (\d) Energen/))) recupera(p, +m[1]);
  if ((m = t.match(/([^.:]+): \+(\d) unità/))) { const a = datiRisorsa(db, codiceDi(db, m[1].trim(), 'Risorsa')); if (a) prendiRisorsa(S, db, p, a.Codice, +m[2]); }
  if (/Aggiungi 1 Nozione a un Topic/.test(t) && p.guizzo.some(x => x?.t === 'topic')) nozioni(p, 1);
}
// Un solo lancio di E20 per luogo e per giro: vale per tutti quelli che sono lì. Un tiro guidato del tutorial vale solo per chi lo riceve, se il luogo ha già il suo.
function tiraLuogo(S, p, dove, voluto) {
  const T = S.tiri ||= {}, gia = T[dove]?.giro === S.giro ? T[dove] : null; if (gia && !voluto) return gia;
  const t = { giro: S.giro, chi: p.id, n: voluto || tira(20) }; if (!gia) T[dove] = t; return t;
}
function lanciaE20(S, db, p) {
  const voluto = forza(db, p, 'E20'); let n = +voluto || 0, f, da, lato = '', terr = false;
  const tiro = tiraLuogo(S, p, p.edificio || p.amb, n), b = bioma(db, p); n = tiro.n;
  if (p.edificio) { da = p.edificio; f = fascia(db.trova('Edifici', da), 'Fascia', n); p.fasciaE = f?.testo || ''; }
  else {
    lato = p.zona === 'i' ? 'Impervio' : 'Variante'; da = `${b}, ${lato}`;
    if (n === 20) { n = tiro.altro ||= tira(20); terr = true; da = `Territorio, ${lato}`; f = fascia(db.Territorio.find(t => t.Lato.includes(lato)), 'Slot', n); }
    else f = fascia(db.trova('Biomi', b), lato, n);
  }
  const di = tiro.chi !== p.id && S.giocatori[tiro.chi]?.nome || ''; // il lancio di un compagno
  p.e20 = { n, amb: p.amb, bioma: b, lato, terr, i: f?.i || 0, testo: f?.testo || 'Nessun effetto.' };
  scrivi(S, p, `${di ? `usa l'E20 di ${di}` : 'lancia l\'E20'}: ${n}. ${p.e20.testo}`);
  evento(S, p, { t: 'e20', facce: 20, n, di, titolo: (di ? `Vale il lancio di ${di} · ` : '') + da, testo: p.e20.testo });
  applicaTesto(S, db, p, p.e20.testo);
}

/* ---------- carte ---------- */

function rivela(p) {
  for (const i of [0, 1]) if (!p.guizzo[i]) p.guizzo[i] = p.repertorio.shift() || p.arsenale.shift() || null;
}
// Chi prende una carta sistema gratis i suoi mazzi fino alla fine del turno: un'Abilità apre mano e Onirux, un Topic o una Mossa il Guizzo.
const libera = (p, k) => { (p.liberi ||= {})[k] = true; };
function daiAbilita(S, db, p, nome) {
  if (!db.trova('Abilità', nome)) { scrivi(S, p, `«${nome}» non è tra le carte di questa avventura`); return; }
  if (tutte(p).includes(nome) || p.onirux.includes(nome)) return;
  const dove = p.mano.length < 7 ? 'mano' : 'onirux'; p[dove].push(nome); libera(p, 'conscio'); scrivi(S, p, `prende ${nome}`); nuova(p, { t: 'abilita', nome, dove });
}
export const nelGuizzo = (p, cod) => p.guizzo.find(t => t?.t === 'topic' && t.codice === cod); // le Nozioni si mettono solo qui
const topicDi = (p, cod) => [...p.guizzo, ...p.repertorio].find(t => t?.t === 'topic' && t.codice === cod);
function daiTopic(S, db, p, cod, nome) {
  let t = topicDi(p, cod); if (t && t.con.length < 3) return t;
  t = { t: 'topic', id: 't' + S.n++, codice: cod, nome: nome || nomeTopic(db, cod), noz: 0, con: [] };
  const v = p.guizzo.indexOf(null); if (v >= 0) p.guizzo[v] = t; else p.repertorio.push(t);
  libera(p, 'guizzo');  scrivi(S, p, `crea il Topic ${t.nome} ${cod}`); nuova(p, { t: 'topic', id: t.id }); return t;
}
function prendi(S, db, p, v) {
  if (v.tipo === 'Abilità') daiAbilita(S, db, p, v.nome);
  else if (v.tipo === 'Topic') { if (!db.Rametti.some(r => r.Codice === v.codice && r.Topic === v.nome)) return 'Questo Topic non esiste.'; ricetta(db, daiTopic(S, db, p, v.codice, v.nome)); }
  else if (v.tipo === 'Entità') { if (!db.trova('Entità', v.nome)) return; if (p.entita.length > 2) return 'La tua area è piena. Cambia ambiente, oppure tocca un\'Entità e toglila a mano.'; entra(S, db, p, v.nome); }
  else if (v.tipo === 'Mossa') {
    if (!db.trova('Mosse', v.nome) || [...p.guizzo, ...p.arsenale].some(c => c?.nome === v.nome) || p.arsenale.length > 7) return;
    p.arsenale.push({ t: 'mossa', id: 'm' + S.n++, nome: v.nome }); rivela(p); libera(p, 'guizzo'); scrivi(S, p, `prende la Mossa ${v.nome}`); nuova(p, { t: 'mosse', nome: v.nome });
  } else if (v.tipo === 'Aspirazione') {
    const r = db.trova('Aspirazioni', v.nome), prim = r?.Tipo === 'Primaria';
    if (!r || p.aspir.includes(v.nome) || p.fatte.includes(v.nome)) return;
    if (p.aspir.filter(a => (db.trova('Aspirazioni', a).Tipo === 'Primaria') === prim).length >= (prim ? 1 : 3)) return 'Non hai posto per un\'altra Aspirazione.';
    p.aspir.push(v.nome); scrivi(S, p, `prende l'Aspirazione ${v.nome}`); nuova(p, { t: 'aspirazioni', nome: v.nome });
  } else if (v.tipo === 'Oggetto') daiOggetto(S, db, p, v.nome, 1);
}
function daiOggetto(S, db, p, nome, tier, essenze = [], ing = []) {
  const r = db.trova('Oggetti', nome), gia = p.equip[r?.Categoria]; if (!r || (gia?.nome === nome && gia.tier >= tier)) return;
  p.equip[r.Categoria] = { nome, tier, cariche: tier, danni: 0, essenze, ing, k: S.n++ }; scrivi(S, p, `equipaggia ${nome}, Tier ${tier}`); nuova(p, { t: 'oggetti', nome });
}
const ricetta = (db, t) => { const r = db.trova('Oggetti', t.nome); if (r && !t.ricetta) { t.ricetta = r['Ricetta (Famiglie)'].split(' · ').map(x => { const [fam, polo = ''] = x.split(' '); return { fam, polo }; }); t.con.push(`Ricetta · ${r.Banco}. ${r['Ricetta (Famiglie)']}.`); } };
function nozioni(p, n) {
  const t = p.guizzo.filter(x => x?.t === 'topic');
  if (t.length === 1) t[0].noz += n; else if (t.length) p.noz += n;
}
function prendiRisorsa(S, db, p, cod, n) {
  const a = datiRisorsa(db, cod); let r = p.risorse.find(x => x.codice === cod);
  if (n < 1) return; if (r?.tratt) return scrivi(S, p, `ha già ${r.nome} trattata: la nuova resta lì`);
  if (!r) {
    if (p.risorse.length >= postiRisorse(db, p)) { if (!p.scelta) p.scelta = { t: 'posto', codice: cod, n }; return; } // posti pieni: si sceglie che cosa lasciare
    p.risorse.push(r = { codice: cod, nome: nomeTopic(db, cod), n: 0, fam: a.Famiglia, polo: a.Polo, rar: a['Rarità'], ess: a.Essenza });
  }
  r.n = Math.min(3, r.n + n); scrivi(S, p, `raccoglie ${n} di ${r.nome}`); evento(S, p, { t: 'risorsa', codice: cod, nome: r.nome, n }); // shortcut: massimo 3 per token, i Contenitori che tolgono il limite servono fuori dal tutorial
}
// Il trattamento di una risorsa, se il giocatore ne ha la Conoscenza: «al Telaio, con 1 Fluido, si piega. Diventa morbida e Umida.»
const ESSENZE = ['Calda', 'Fredda', 'Umida', 'Secca', 'Volatile', 'Fissa', 'Soave', 'Aspra'];
export function trattamento(db, p, r) {
  const t = !r.tratt && conoscenze(p).find(c => c.startsWith('Trattamento') && db.Rametti.some(k => k.Codice === r.codice && k.Conoscenza === c)), m = t && t.match(/^Trattamento: al(?:la)? (\S+?)(?:, con 1 (.+?),)? si .*?Diventa(?:no)? \S+ e (?:resta )?([A-Z]\S+?)[.,]/);
  return m ? { testo: t, banco: m[1], aiuto: m[2] || '', ess: ESSENZE.find(e => e.slice(0, 3) === m[3].slice(0, 3)) } : null;
}
// Perché adesso non si può raccogliere, letto dalla nota della carta: «Orti, solo con Linfa alta», «Da un Biancore Esausto a distanza 1».
export function divieto(db, p, r) {
  const N = r.Nota, da = N.match(/[Dd]a (?:un )?(\S+?)( Esausto)? a distanza 1/), qui = !p.edificio && N.includes(db.amb(p.amb).Nome); let m;
  if (!qui && !(da && p.entita.some(e => e.nome === da[1] && e.dist === 1 && (!da[2] || e.esausta)))) return `Si raccoglie qui: ${N}.`;
  if ((m = N.match(/solo con (Linfa [a-z ]+)/)) && p.ciclo !== m[1]) return `Si trova solo con ${m[1]}. Ora è ${p.ciclo}.`;
  if (/con un Attrezzo/.test(N) && !attrezzo(p)) return p.equip.Attrezzo ? 'Il tuo Attrezzo è troppo danneggiato.' : 'Serve un Attrezzo equipaggiato.';
  if ((m = N.match(/nessun (.+?) nell'area/)) && p.entita.some(e => e.nome === m[1] && !e.esausta)) return `C'è ${m[1]} nell'area.`;
  if (/senza Disagio del Bordo/.test(N) && disagio(p)) return 'Hai Disagio del Bordo.';
  if (/permesso dei Melari/.test(N) && !conoscenze(p).some(c => c.includes('spillare la Melata'))) return 'Serve il permesso dei Melari.';
  return '';
}
const attrezzo = p => { const o = p.equip.Attrezzo; return o && o.danni < Math.max(1, o.tier) ? o : null; };
const conoscenze = p => [...p.guizzo, ...p.repertorio].flatMap(t => t?.con || []);
// Un'unità vale 1, 3 o 5, il doppio se si sa che la sua Essenza è gradita.
export const valore = (p, r) => ({ Comune: 1, Rara: 3, Pregiata: 5 })[r.rar] * (conoscenze(p).some(c => c.includes(`gradisce l'Essenza ${r.ess}`)) ? 2 : 1);
// I doni che danno Reputazione nell'edificio in cui si è: solo quelli scritti nelle Conoscenze possedute, «Legante di valore 2 alla Bottega».
export function graditi(db, p) {
  const e = db.trova('Edifici', p.edificio); if (!e) return []; const qui = [e.Nome, e.Ambiente.replace(/ #.*/, '')];
  return conoscenze(p).flatMap(c => [...c.matchAll(/(\S+) di valore (\d+)([^,.]*)/g)].filter(m => qui.some(l => m[3].includes(l) || c.split(':')[0].includes(l))).map(m => ({ fam: m[1], valore: +m[2] })));
}
// Voci del rametto: cosa si può prendere e cosa manca.
export function rametto(db, p, t) {
  const presi = [...p.guizzo, ...p.repertorio].filter(x => x?.t === 'topic' && x.codice === t.codice), con = presi.flatMap(x => x.con), noz = presi.reduce((s, x) => s + x.noz, 0);
  const righe = db.Rametti.filter(r => r.Codice === t.codice);
  return righe.map(r => {
    const presa = con.includes(r.Conoscenza) || (r.Conoscenza.startsWith('Ricetta') && !!t.ricetta), prima = r.Dopo && righe.find(x => x.ID === r.Dopo);
    const manca = [prima && !con.includes(prima.Conoscenza) && 'viene dopo ' + r.Dopo, noz < +r.Nozioni && `servono ${r.Nozioni} Nozioni`, r['Altro Topic'] && !p.guizzo.some(x => x?.nome === r['Altro Topic']) && `serve ${r['Altro Topic']} nel Guizzo`, num(r['Reputazione'] || 0) > (p.rep || 0) && `serve Reputazione ${r['Reputazione']}`, t.con.length > 2 && 'carta piena'].filter(Boolean);
    return { testo: r.Conoscenza, noz: +r.Nozioni, presa, manca };
  });
}
function impara(S, db, p, t, testo, noz) {
  for (const x of [t, ...[...p.guizzo, ...p.repertorio].filter(y => y?.t === 'topic' && y !== t && y.codice === t.codice)]) { const q = Math.min(noz, x.noz); x.noz -= q; noz -= q; }
  t.con.push(testo); scrivi(S, p, `impara: ${testo}`); let m;
  if ((m = testo.match(/dà la carta «(.+?)»/)) || (m = testo.match(/^(?:Abilità|Istinto) (.+?)(?: [A-Z]\d\d)?\.$/))) daiAbilita(S, db, p, m[1]);
  if ((m = testo.match(/^Topic «(.+?)» ([A-Z]\d\d)/))) { const n = daiTopic(S, db, p, m[2], m[1]); if (/Ricetta già scritta/.test(testo)) ricetta(db, n); }
}

/* ---------- Prove ---------- */

function valuta(db, p, v) {
  v.esito = v.colmata || v.ak === v.ka ? 'AKA' : v.ak > v.ka ? 'AK' : 'KA';
  const s = somma(db, p), soglia = letale(db, p) ? Math.min(v.ak, v.ka) : Math.max(v.ak, v.ka);
  v.fallita = v.esito !== 'AKA' && s > soglia ? `Le Condizioni sommano ${s} e il dado fa ${soglia}` : '';
}
// Da dove arriva un CD+ su questa Abilità, se c'è: un'Entità che aiuta la raccolta, o un compagno che ha passato l'ostacolo con AKA.
export function vantaggio(S, db, p, r) {
  const e = r.Tipo === 'Raccolta' && p.entita.find(e => db.trova('Entità', e.nome).Tratti.match(/Raccolta ([^·]+?) CD\+/)?.[1].includes(r.Famiglia));
  return e ? `${e.nome} ti aiuta` : p.scia?.codice === r.Codice && S.giro <= p.scia.giro + 1 ? 'Segui chi è già passato' : tempo(S, db, r) > 0 ? 'Il Ciclo ti aiuta' : '';
}
// L'oggetto che con 1 carica dà CD+ a questa Abilità. La carica si spende solo se si rilancia.
// Che cosa dicono la fase del Ciclo e il meteo su questa Abilità: 1 con CD+, −1 con CD−, 0 se niente o se si annullano.
export const tempo = (S, db, r) => [db.Ciclo[S.fase]['Effetto di fase'], S.meteo].reduce((n, t) => {
  const [, segno, che, fam] = t.match(/CD([+−]) a (raccogliere|Percorrere)([^.]*)/) || [];
  return n + ((che === 'raccogliere' ? r.Tipo === 'Raccolta' && (!fam || fam.includes(r.Famiglia)) : r.Nome === che) ? (segno === '+' ? 1 : -1) : 0);
}, 0);
export const spinta = (db, p, r) => Object.values(p.equip).find(o => o?.cariche > 0 && o.danni < Math.max(1, o.tier) && db.trova('Oggetti', o.nome)['Effetto 1'] === `Spendi 1 carica: CD+ a ${r.Nome}.`);
// Con che cosa si ricarica un oggetto, se lo si è scoperto: lo dice una Conoscenza del suo Topic.
export const ricaricaCon = (db, p, o) => { const c = db.Rametti.find(k => k.Topic === o.nome && /^Ricarica: /.test(k.Conoscenza)); return c && { cod: c.Codice, risorsa: c.Conoscenza.match(/1 unità di (.+?) aggiunge/)[1], sa: conoscenze(p).includes(c.Conoscenza) }; };
function prova(S, db, p, carta, per) {
  const r = db.trova('Abilità', carta), blocco = effettoSu(db, p, new RegExp('Non puoi usare ' + r.Categoria));
  if (blocco && r.Tipo !== 'Istinto') return `${blocco.nome}: non puoi usare ${r.Categoria}.`;
  if (p.slot !== carta) {
    const i = p.mano.indexOf(carta); if (i < 0) return 'Non hai questa carta in mano.';
    p.mano.splice(i, 1); if (p.slot) p.mano.push(p.slot); p.slot = carta;
  }
  const v = { carta, per, ak: tira(facce(POLI[p.ak])), ka: tira(facce(POLI[p.ka])), dadi: [POLI[p.ak], POLI[p.ka]], colmata: false, cd: '' };
  const piu = vantaggio(S, db, p, r), meno = effettoSu(db, p, new RegExp('CD− a ' + r.Categoria)) || tempo(S, db, r) < 0; if (piu && !meno) v.cdPiu = piu;
  else if (!piu && !meno && spinta(db, p, r)) { v.oggetto = spinta(db, p, r).nome; v.cdPiu = `${v.oggetto}: rilanci con 1 carica`; }
  const voluto = forza(db, p, carta), A = facce(v.dadi[0]), K = facce(v.dadi[1]), m = Math.min(A, K);
  if (voluto === 'AK') { v.ak = A; v.ka = lim(v.ka, 1, A - 1); } else if (voluto === 'KA') { v.ka = K; v.ak = lim(v.ak, 1, K - 1); }
  else if (voluto === 'AKA') v.ak = v.ka = tira(m);
  else if (voluto === 'scarto 1') { v.ak = 1 + tira(m - 1); v.ka = v.ak - 1; }
  else if (v.ak === v.ka && !piu && meno) { v.cd = 'CD−: AKA rilanciato'; v.ak = tira(facce(POLI[p.ak])); }
  valuta(db, p, v); p.prova = v; S.lanci = (S.lanci || 0) + 1; v.n = S.lanci;
}
function conseguenza(S, db, p, testo, polo, ent) {
  let m;
  if (!testo) return;
  if (/^Bilancia/.test(testo)) sali(p, polo);
  else if ((m = testo.match(/^(\d) Energen/))) paga(S, p, +m[1]);
  else if ((m = testo.match(/^(\d) Fatic/))) affatica(S, p, +m[1]);
  else if ((m = testo.match(/^Pazienza (−\d)/))) { if (ent) pazienza(S, db, p, ent, num(m[1])); }
  else if ((m = testo.match(/^Subisci (.+?)(?: a (\d))?$/))) { if (!subisci(S, db, p, p, m[1], +(m[2] || 1))) paga(S, p); }
  else if (/L'Entità si allontana/.test(testo) && ent) allontana(S, p, ent);
  else if (/−1 Tier/.test(testo)) { if (p.lavoro) p.lavoro.meno = true; }
  else if (/^1 danno (all'Attrezzo|al Bastone)/.test(testo)) { const o = attrezzo(p); if (o) { o.danni++; o.cariche = Math.min(o.cariche, o.tier - o.danni); scrivi(S, p, `${o.nome} prende 1 danno`); } else paga(S, p); }
  else if ((m = testo.match(/^Il (\S+) si allontana di 1/))) { const e = p.entita.find(x => x.nome === m[1] && x.dist === 1); if (e) allontana(S, p, e); }
  else scrivi(S, p, `da applicare a mano: ${testo}`);
}
// Quello che uno Stile dà ai prossimi Colpi.
const stile = (p, t) => { if (/Aggiungi 1 dado/.test(t)) p.bonus = 1; if (/colpiscono anche un'altra/.test(t)) p.doppio = true; if (/previene 1 danno in più/.test(t)) p.guardia = 1; if (/Ogni 5 sposta il cubo nero di 2/.test(t)) p.incalza = 2; };
function risolvi(S, db, p) {
  const v = p.prova, r = db.trova('Abilità', v.carta), per = v.per, es = v.esito, testo = r['Esito ' + es]; p.prova = null;
  const ent = p.entita.find(e => e.id === per.ent);
  scrivi(S, p, `${v.carta}: ${v.ak} e ${v.ka}, ${v.fallita ? 'non riesce' : es}`);
  if (v.fallita) return paga(S, p);
  if (es === 'AKA') { p.ak = Math.max(0, p.ak - 1); p.ka = Math.max(0, p.ka - 1); }
  else if (per.t !== 'impara') conseguenza(S, db, p, r['Conseguenza ' + es], es.toLowerCase(), per.t === 'conversa' ? null : ent);
  switch (per.t) {
    case 'percorrere': {
      let zone = es === 'AK' ? ['v', 's'] : es === 'KA' ? ['v', 'i'] : ['v', 'i', 's'];
      p.scelta = { t: 'zona', amb: per.amb, zone, es }; break;
    }
    case 'ostacolo': if (es === 'AKA') for (const g of Object.values(S.giocatori)) if (g !== p && g.amb === p.amb && g.zona === p.zona) g.scia = { codice: r.Codice, giro: S.giro };
      arriva(S, db, p, per.amb, 'v', null, es); if (es === 'AKA') scrivi(S, p, 'chi lo segue ha CD+ sull\'ostacolo'); break;
    case 'presenza': evento(S, p, { t: 'aura', nome: ent?.nome || '', verso: per.verso, polo: es });
      if (per.ent === 'lontane') { // chi è già a distanza 3 lascia l'area: con più Entità si sceglie quali
        const v = p.entita.filter(e => e.dist === 3); if (v.length > 1) p.scelta = { t: 'congeda', ent: v.map(e => e.id) }; else if (v[0]) via(S, p, v[0]);
        break;
      }
      if (per.ent === 'tutte') { // ci si allontana insieme da tutte le Entità ingaggiate
        if (es === 'AKA') p.scelta = { t: 'distanza', ent: 'tutte', tra: [2, 3] };
        else for (const e of p.entita) if (e.dist < 3) e.dist = es === 'KA' ? 3 : e.dist + 1;
        break;
      }
      if (!ent) break;
      if (es !== 'AK') p.scelta = { t: 'distanza', ent: ent.id, tra: es === 'KA' ? [1, 3] : [1, 2, 3] };
      else ent.dist = lim(ent.dist + per.verso, 1, 3);
      break;
    case 'conversa': {
      if (!ent) break;
      if (ent.ostile) {
        if (es === 'KA') agisce(S, db, p, ent);
        else if (es === 'AKA' || v.ak > ent.danni) { ent.ostile = false; ent.fugge = false; ent.paz = 1; ent.riga = 0; scrivi(S, p, `calma ${ent.nome}`); }
        break;
      }
      ent.ultimo = es; if (es === 'AKA') segna(p, 'incassato ' + ent.nome);
      const n = +(testo.match(/(\d) Nozion/)?.[1] || 0); evento(S, p, { t: 'parla', nome: ent.nome, polo: es, n });
      if (/su ogni Topic/.test(testo)) p.guizzo.forEach(t => { if (t?.t === 'topic') t.noz += n; }); else nozioni(p, n);
      if (es === 'AKA') { p.incasso = true; pazienza(S, db, p, ent, +(testo.match(/Pazienza \+(\d)/)?.[1] || 0)); }
      else conseguenza(S, db, p, r['Conseguenza ' + es], '', ent);
      break;
    }
    case 'impara': if (es === 'KA') scrivi(S, p, 'non impara: serve AK o AKA'); else { evento(S, p, { t: 'parla', nome: p.insegna?.nome, polo: es, n: 1 }); prendi(S, db, p, per.voce); p.insegna = null; } break;
    case 'interiorizza': evento(S, p, { t: 'pensiero', codice: per.codice }); p.scelta = { t: 'interiorizza', codice: per.codice, n: es === 'KA' ? 1 : 2, fatte: [] }; break;
    case 'raccolta': {
      const m = testo.match(/^(\d)(?:D(\d+))?(?: \+ (\d))? unità/);
      if (m) prendiRisorsa(S, db, p, r.Codice, m[2] ? tira(+m[2]) + +(m[3] || 0) : +m[1]); else scrivi(S, p, testo);
      if ((testo.match(/Recupera (\d) Energen/))) recupera(p, 1);
      { const o = testo.match(/(?:Un|Il) (\S+) (?:nell'area )?diventa ostile/), n = testo.match(/Entra un (\S+) ostile/), e = o && p.entita.find(x => x.nome === o[1]); if (e) diventaOstile(S, db, p, e); if (n) entra(S, db, p, n[1], 3, true); }
      break;
    }
    case 'cura': evento(S, p, { t: 'cura', nome: per.cond }); curaCond(S, db, p, per.cond); break;
    case 'banco': lavora(S, db, p, +(testo.match(/Lavora (\d)/)?.[1] || 0), es === 'AKA'); break;
    case 'stile': if (es === 'AKA') p.scelta = { t: 'stile', opz: [r['Esito AK'], r['Esito KA']] }; else stile(p, testo); break;
    default: scrivi(S, p, testo);
  }
}
function arriva(S, db, p, amb, zona, edificio = null, polo = 'AKA') {
  const cambia = amb !== p.amb || !!edificio !== !!p.edificio;
  if (cambia) p.entita = p.entita.filter(e => { const r = db.trova('Entità', e.nome); return !(r.Unica === 'SI' ? amb !== p.amb : /Radicato/.test(r.Tratti) || (e.dist === 3 && !e.ostile)); });
  if (amb !== p.amb) p.condizioni = p.condizioni.filter(c => !['Assuefatto'].includes(c.nome));
  if (cambia || zona !== p.zona) evento(S, p, { t: 'passi', da: p.edificio || p.zona, a: edificio || (amb !== p.amb ? 'mappa' : zona), polo, dove: edificio || (amb !== p.amb ? db.amb(amb).Nome : '') });
  Object.assign(p, { amb, zona, edificio, fasciaE: '', scelta: null }); if (!p.luoghi.includes(amb)) p.luoghi.push(amb);
  scrivi(S, p, `arriva: ${edificio || db.amb(amb).Nome + ', ' + ZONE[zona]}`);
}
const nome1 = (db, ing, p) => p.risorse.filter(r => r.fam === ing.fam && r.n > 0).sort((a, b) => (b.polo === ing.polo) - (a.polo === ing.polo))[0];
function lavora(S, db, p, n, aka) {
  const L = p.lavoro, prima = L.ing.filter(i => i.fatto).length; if (aka) L.aka = true;
  for (const i of L.ing) {
    if (!n) break; if (i.fatto) continue;
    const r = nome1(db, i, p); if (!r) continue;
    r.n--; n--; i.fatto = { nome: r.nome, codice: r.codice, polo: r.polo, rar: r.rar, ess: r.ess }; scrivi(S, p, `lavora ${r.nome}`);
  }
  p.risorse = p.risorse.filter(r => r.n > 0);
  if (L.ing.filter(i => i.fatto).length > prima) evento(S, p, { t: 'banco', fam: L.ing.filter(i => i.fatto).map(i => i.fam), tot: L.ing.length });
  if (L.ing.every(i => i.fatto)) {
    const materia = Math.min(...L.ing.map(i => ({ Comune: 1, Rara: 2, Pregiata: 3 })[i.fatto.rar] || 1));
    const tier = Math.max(0, Math.min(5, materia + (L.ing.every(i => !i.polo || i.polo === i.fatto.polo) ? 1 : 0) + (L.aka ? 1 : 0) - (L.meno ? 1 : 0)));
    daiOggetto(S, db, p, L.oggetto, tier, L.ing.map(i => i.fatto.ess), L.ing.map(i => i.fatto.codice)); p.lavoro = null;
  }
}

/* ---------- combattimento ---------- */

// Fa i Colpi con una Mossa. Una Mossa difensiva non ha bersaglio: i dadi restano sulla carta fino al prossimo turno.
function attacca(S, db, p, a) {
  const c = p.guizzo[a.i], m = c?.t === 'mossa' && db.trova('Mosse', c.nome), dif = m && m.Difensiva === 'SI', e = dif ? p.entita.filter(x => x.ostile && !x.esausta).sort((x, y) => x.dist - y.dist)[0] : p.entita.find(x => x.id === a.ent);
  if (!m || (!e && !dif)) return 'Scegli un\'Entità e una Mossa nel Guizzo.';
  if (!dif && m.Categoria === 'Contatto' && e.dist > 1) return 'È una Mossa di Contatto: serve la distanza 1.';
  if (!dif && e.dist > 2) return 'L\'Entità è lontana.';
  if (!dif && e.esausta) return `${e.nome} è già Esausta.`;
  if (m.Stile !== 'Istintiva' && !p.slot?.includes(m.Stile)) return `Serve lo Stile ${m.Stile} nello Slot Abilità.`;
  const contro = p.contro === m.Nome, seguito = !contro && p.colpi?.giro === S.giro && !p.colpi.contro, gratis = seguito && p.colpi.coperte && db.trova('Mosse', p.colpi.mossa).Incastro === m.Nome && !p.colpi.incastro;
  const extra = lim(Math.floor(+a.extra) || 0, 0, p.extra - (seguito && !gratis ? 1 : 0)), n = Math.min(9, secondaFila(p) + extra + p.bonus);
  if (seguito && !gratis && !p.extra) return 'Il secondo attacco costa 1 Energeno Extra.';
  if (n < 1) return 'Non hai Energeni nella seconda fila: recupera prima di attaccare.';
  if (!seguito) { const no = usaAzione(p, contro); if (no) return no; if (contro) p.contro = ''; } else if (!gratis) p.extra--;
  p.extra -= extra; p.bonus = 0;
  const r = e && db.trova('Entità', e.nome), gia = e?.fugge, eff = m['Effetto (con il 6)']; if (!dif) diventaOstile(S, db, p, e);
  const voluto = forza(db, p, 'Colpi')?.split(' ') || [], dadi = Array.from({ length: n }, (_, i) => +voluto[i] || tira(6));
  if (effettoSu(db, p, /CD− .*Colpi/) && !(m.Categoria !== 'Contatto' && effettoSu(db, p, /Colpi di Contatto/))) dadi[dadi.indexOf(Math.min(...dadi))] = tira(6);
  const libere = m.Facce.split('-').map(Number), esiti = [], coperti = []; let arm = dif ? [] : (r.Armatura || '').split(',').map(Number), sei = dadi.filter(x => x === 6).length;
  if (a.calda && arm.some(Boolean) && scaldato(p)) { p.equip.Attrezzo.cariche--; arm = []; scrivi(S, p, `il calore di ${p.equip.Attrezzo.nome} passa la corteccia`); }
  // «Gira un dado sulla faccia opposta»: un dado a vuoto che, girato, copre una faccia; altrimenti un 2, che diventa 5
  if (/^Gira un dado/.test(eff)) for (let k = sei; k > 0; k--) {
    const vuote = [...libere], fuori = dadi.map((x, i) => { const q = vuote.indexOf(x); if (q >= 0) vuote.splice(q, 1); return q < 0 && x < 5 ? i : -1; }).filter(i => i >= 0);
    const j = fuori.find(i => vuote.includes(7 - dadi[i])) ?? fuori.find(i => dadi[i] === 2); if (j >= 0) dadi[j] = 7 - dadi[j];
  }
  let d = 0; const sposta = v => { if (e?.ostile) e.nero = lim(e.nero + v, 1, facce(r.Dado)); };
  for (const x of dadi) {
    const i = libere.indexOf(x);
    if (i >= 0) { libere.splice(i, 1); coperti.push(x); const ferma = arm.includes(x); if (!ferma && !dif) d++; esiti.push(dif ? 'para' : ferma ? 'fermo' : 'faccia'); }
    else if (x < 5) { paga(S, p); esiti.push('costo'); }
    else if (x === 5) { sposta((a.cinque > 0 ? 1 : -1) * (p.incalza || 1)); esiti.push('nero'); }
    else esiti.push('sei');
  }
  const coperte = coperti.length, completa = !libere.length, conto = [], agg = (q, t) => { d += q; conto.push([q, t]); };
  const prossima = () => { p.incalza = 0; p.guizzo[a.i] = p.arsenale.shift() || p.repertorio.shift() || null; p.arsenale.push(c); if (!p.guizzo[a.i]) rivela(p); };
  if (dif) {
    const peso = +(eff.match(/Ogni dado previene (\d)/)?.[1] || 1) + (p.guardia || 0), resta = coperte * peso; p.guardia = 0;
    p.difesa = coperte ? { mossa: m.Nome, tipi: [...eff.matchAll(/danno (\w+)/g)].map(x => x[1]), resta, completa, fermo: /nessuno cambia la tua distanza/.test(eff), rende: completa ? +(eff.match(/recupera (\d) Energen/)?.[1] || 0) : 0 } : null;
    p.colpi = { giro: S.giro, dadi, esiti, mossa: m.Nome, difesa: true, danni: resta, conto: [[resta, `${coperte} ${coperte === 1 ? 'dado copre' : 'dadi coprono'} una faccia, ${peso} per dado`]], facce: m.Facce, coperte, completa, incastro: gratis, nome: '', esito: '', n: S.n++ };
    scrivi(S, p, `si difende con ${m.Nome}: può fermare ${resta} danni`); segna(p, 'difesa'); return prossima();
  }
  conto.push([d, `${d} ${d === 1 ? 'dado copre' : 'dadi coprono'} una faccia della Mossa`]); const fermi = esiti.filter(x => x === 'fermo').length; // da dove arriva ogni danno, per la scheda dei Colpi
  if (fermi) conto.push([0, `${fermi} fermat${fermi > 1 ? 'i' : 'o'} dall'Armatura`]);
  if (completa) agg(n, 'Mossa completa, +1 per ogni dado lanciato');
  if (sei && coperte) {
    let k, q; const altra = p.entita.find(x => x !== e && x.ostile && !x.esausta);
    if (/^\+1 danno\.$/.test(eff)) agg(sei, 'effetto della Mossa, +1 per ogni 6');
    else if ((k = eff.match(/^\+1 danno per ogni (\d)/))) { q = coperti.filter(x => x === +k[1]).length * sei; if (q) agg(q, `effetto della Mossa, +1 per ogni ${k[1]} sulla carta`); }
    else if ((k = eff.match(/coperto entrambi gli (\d), \+(\d) danni/))) { if (coperti.filter(x => x === +k[1]).length > 1) agg(+k[2], `effetto della Mossa, hai coperto entrambi gli ${k[1]}`); }
    else if ((k = eff.match(/Allontana l'Entità di (\d)/))) allontana(S, p, e, +k[1]);
    else if (/Sposta di 1 il cubo nero/.test(eff)) sposta((a.cinque > 0 ? 1 : -1) * sei);
    else if (/Porta l'Entità a distanza 1/.test(eff)) e.dist = 1;
    else if ((k = eff.match(/^L'Entità subisce (.+?)\./))) subisci(S, db, p, e, k[1]);
    else if (/a una seconda Entità/.test(eff)) { if (altra) altra.danni += 1; }
    else if (!/^Gira un dado/.test(eff)) scrivi(S, p, `effetto da applicare: ${eff}`);
  }
  if (e.riga && /si difende/i.test(cella(db, e).azione)) { conto.push([-d, `${e.nome} si difende e annulla tutto`]); d = 0; scrivi(S, p, `${e.nome} si difende e assorbe tutto`); }
  const altra = p.doppio && p.entita.find(x => x !== e && x.ostile && !x.esausta); if (altra) { altra.danni += d; scrivi(S, p, `colpisce anche ${altra.nome}`); } p.doppio = false;
  e.danni += d; p.colpi = { giro: S.giro, dadi, esiti, mossa: m.Nome, danni: d, conto, facce: m.Facce, tot: e.danni, nero: e.nero, coperte, completa, contro, incastro: gratis, nome: e.nome, esito: '', n: S.n++ };
  if (gia && completa) { e.esausta = true; segna(p, 'esausta ' + e.nome); p.colpi.esito = `${e.nome} è Esausta.`; }
  else if (e.danni >= e.nero && !e.fugge) {
    const x = tira(facce(r.Dado));
    if (x > e.danni) { e.nero = x; p.colpi.esito = `${e.nome} lancia ${x} e resiste.`; } else { e.nero = e.danni; e.fugge = true; p.colpi.esito = /Sfidante/.test(r.Tratti) ? `${e.nome} lancia ${x} e vacilla. Uno Sfidante non fugge: completa una Mossa per renderlo Esausto.` : `${e.nome} lancia ${x} e fugge.`; }
  }
  scrivi(S, p, `usa ${m.Nome} su ${e.nome}: ${d} danni. ${p.colpi.esito}`);
  if (e.fugge) segna(p, 'fuga ' + e.nome);
  prossima();
}
// Un Attrezzo Caldo, con una carica, passa l'Armatura di chi ha la Corteccia Vecchia. Lo può fare chi lo ha scoperto.
export const scaldato = p => attrezzo(p)?.cariche > 0 && p.equip.Attrezzo.essenze?.includes('Calda') && conoscenze(p).some(c => /Essenza Calda.*passa la/i.test(c) || /passa la Corteccia Vecchia/.test(c));

/* ---------- turno e Riposo ---------- */

// Una sola azione a turno, la seconda costa 1 Extra. Un Contrattacco non la spende.
function usaAzione(p, gratis) {
  if (esausto(p)) return 'Sei Esausto: puoi solo riposare.';
  if (p.fase !== 'azione') return p.fase === 'inizio' ? 'Prima comincia il turno.' : 'Il tuo turno è finito.';
  if (gratis) return;
  if (p.azioni > 0 && !p.extra) return 'Hai già agito. Una seconda azione costa 1 Energeno Extra.';
  if (p.azioni > 0) p.extra--;
  p.azioni++;
}
function giroNuovo(S, db, forza) {
  const g = Object.values(S.giocatori), r = p => p.riposo || p.svegliato || 0; if (!g.length) return; // chi si è svegliato prima conta lo stesso per il Ciclo
  if (g.every(r)) {
    const k = Math.min(...g.map(r)); S.fase = (S.fase + k) % db.Ciclo.length; S.cicli = (S.cicli || 0) + k;
    const n = tira(20); S.meteo = `${n}. ${fascia(db.Ciclo[S.fase], 'Meteo', n)?.testo || ''}`;
    scrivi(S, null, `Il Ciclo avanza: ${db.Ciclo[S.fase].Fase}. Meteo ${S.meteo}`);
    if (/Brivido/.test(S.meteo)) for (const p of g) { const x = tira(20), t = fascia(db.Territorio[0], 'Slot', x)?.testo || ''; scrivi(S, p, `Territorio ${x}: ${t}`); applicaTesto(S, db, p, t); }
    g.forEach(p => { p[p.riposo ? 'riposo' : 'svegliato'] -= k; });
  }
  if (forza || g.every(p => p.fase === 'fatto' || p.fase === 'riposa')) {
    S.giro++; g.forEach(p => { if (!p.riposo) Object.assign(p, { fase: 'inizio', azioni: 0, riordinato: p.fase === 'riposa', prova: null, scelta: null, colpi: null }); });
  }
}
function riposa(S, db, p, a) {
  const amb = db.amb(p.amb), ha = t => Object.values(p.equip).some(o => o && [db.trova('Oggetti', o.nome)?.['Tratto 1'], db.trova('Oggetti', o.nome)?.['Tratto 2']].includes(t));
  if (!esausto(p) && (p.edificio || p.zona !== 's')) return 'Si riposa in Zona di Sosta, fuori dagli edifici.'; // da Esausto non puoi muoverti: riposi dove sei
  if (p.fase !== 'azione' && p.fase !== 'inizio') return 'Il tuo turno è finito.';
  if (!esausto(p) && p.entita.some(e => e.dist < 3)) return 'Non puoi riposare con un\'Entità ingaggiata. Allontanati a distanza 3.';
  p.edificio = null;
  if (amb.Tipo === 'Angusto' && !esausto(p) && (a.lungo || !ha('Giaciglio'))) return 'Qui serve un Giaciglio, e si può fare solo la Siesta.';
  if (amb.Tipo === 'Malsano' && !esausto(p) && !ha('Luce')) return 'Qui serve una Luce.';
  for (const e of [...p.entita]) via(S, p, e); // chi entra dopo, se il Riposo è interrotto, resta
  let interrotto = false;
  if (amb.Tipo === 'Selvatico' && !ha('Giaciglio')) {
    const { n } = tiraLuogo(S, p, 'riposo ' + p.amb), f = fascia(db.trova('Biomi', biomaDi(db, p.amb, 'Zona Variante')), 'Variante', n); interrotto = f?.i < 3;
    scrivi(S, p, `Riposo, E20: ${n}. ${interrotto ? 'Interrotto. ' + f.testo : 'Tranquillo.'}`); if (interrotto) applicaTesto(S, db, p, f.testo);
  }
  if (a.lungo && !interrotto) {
    p.fatica = 0; p.sfinito = false; p.maxExtra = 4; p.condizioni.slice().forEach(c => curaCond(S, db, p, c.nome)); p.energeni = spazioEn(p); p.extra = 4; p.dormito = true;
    for (const o of Object.values(p.equip)) if (Object.values(db.trova('Oggetti', o.nome) || {}).includes('Rigenerante')) o.cariche = o.tier - o.danni;
  } else for (const o of (Array.isArray(a.opz) && a.opz.length ? a.opz : ['fatica']).slice(0, interrotto ? 1 : 2)) {
    if (o === 'fatica') { p.fatica = Math.max(0, p.fatica - 4); if (p.fatica < 5) p.sfinito = false; }
    if (o === 'condizione' && p.condizioni.length) curaCond(S, db, p, (effettoSu(db, p, /Non puoi/) || p.condizioni.reduce((x, y) => y.v > x.v ? y : x)).nome); // prima quella che blocca, poi la più alta
    if (o === 'oggetto') for (const x of Object.values(p.equip)) if (Object.values(db.trova('Oggetti', x.nome)).includes('Rigenerante')) x.cariche = x.tier - x.danni;
  }
  lanciaBilancia(p); evento(S, p, { t: 'riposo', testo: a.lungo ? 'Dormita' : 'Siesta' }); p.riposo = a.lungo ? 2 : 1; p.svegliato = 0; p.fase = 'riposa'; p.prova = p.scelta = null; if (!p.maxExtra) p.maxExtra = 4;
  scrivi(S, p, `finisce la ${a.lungo ? 'Dormita' : 'Siesta'}`); giroNuovo(S, db);
}
function fineTurno(S, db, p, a) {
  if (p.fase !== 'azione') return 'Prima comincia il turno.';
  if (p.prova || p.scelta) return 'Finisci prima la Prova in corso.';
  p.liberi = {}; // le carte prese da qui in poi, dalle azioni delle Entità, valgono per il turno dopo
  for (const e of [...p.entita]) if (!e.ostile && e.dist === 1) pazienza(S, db, p, e, -1);
  if (a.recupero) { const n = tira(12); recupera(p, n); evento(S, p, { t: 'dado', facce: 12, n, titolo: 'Recupero', testo: `Riprendi fino a ${n} Energeni e metti 1 Fatica.` }); scrivi(S, p, `recupera: D12 fa ${n}, 1 Fatica`); affatica(S, p); p.recuperato = n; }
  frecce(S, db, p, p);
  p.fase = 'fatto'; p.incasso = false; p.noz = 0;
  for (const e of [...p.entita]) if (db.trova('Entità', e.nome).Ordine !== 'Fulminea') agisce(S, db, p, e);
  giroNuovo(S, db);
}

/* ---------- azioni ---------- */

const titola = (t, x) => { if (typeof x === 'string') t.titolo = x.trim().slice(0, 70); };
// Cambiare le carte costa 1 Energeno per turno, qualunque sia il numero di carte. Dopo un Riposo è gratis.
const riordina = (S, p, k) => {
  if (p.liberi?.[k]) return;
  if (!['inizio', 'azione'].includes(p.fase)) return 'Le carte si cambiano nel tuo turno.';
  if (p.riordinato) return;
  if (p.energeni + p.extra < 1) return 'Per cambiare le carte serve 1 Energeno.';
  paga(S, p); p.riordinato = true;
};
// Mano e Onirux come saranno con il piano. Le carte arrivate dopo averlo scritto restano dove sono.
export function pianoDi(p) {
  const tutte = [...p.mano, ...p.onirux], P = p.piano || { mano: p.mano, via: p.onirux };
  const mano = [...P.mano.filter(n => tutte.includes(n)), ...p.mano.filter(n => !P.mano.includes(n) && !P.via.includes(n))].slice(0, 7), onirux = tutte.filter(n => !mano.includes(n));
  return { mano, onirux, scambi: mano.some(n => !p.mano.includes(n)) || onirux.some(n => !p.onirux.includes(n)) };
}
function applicaPiano(S, p) {
  const v = pianoDi(p), no = v.scambi && riordina(S, p, 'conscio'); if (no) return no; // senza Energeni il piano aspetta. Cambiare solo l'ordine è gratis
  p.mano = v.mano; p.onirux = v.onirux; p.piano = null; p.pianoFatto = v.scambi;
}
// Mette una carta in un posto del Guizzo: quella che c'era torna nel suo mazzo.
function metti(db, p, i, c) {
  const v = p.guizzo[i]; p.guizzo[i] = c; if (!v) return;
  (v.t === 'mossa' ? p.arsenale : p.repertorio).push(v); if (v.t === 'topic') p.condizioni = p.condizioni.filter(x => !/cambiando il Topic/.test(db.trova('Condizioni', x.nome).Rimozione));
}
const AZIONI = {
  prendi(S, db, p, a) { if (a.v && typeof a.v.nome === 'string') return prendi(S, db, p, a.v); },
  passo(S, db, p) { avanza(db, p); }, // via d'uscita se un passo resta bloccato
  visto(S, db, p, a) { // chiude la carta in primo piano; per un Topic porta anche la frase scritta dal giocatore
    const x = p.nuove.shift(), t = x?.t === 'topic' && [...p.guizzo, ...p.repertorio].find(k => k?.id === x.id);
    if (t) titola(t, a.titolo);
  },
  titola(S, db, p, a) { const t = [...p.guizzo, ...p.repertorio].find(k => k?.t === 'topic' && k.id === a.id); if (t) titola(t, a.titolo); },
  guida(S, db, p, a) { if (typeof a.k === 'string' && a.k.length < 9 && !p.visti.includes(a.k)) p.visti.push(a.k); },
  inizia(S, db, p) {
    if (esausto(p)) return 'Sei Esausto: puoi solo riposare.';
    if (p.fase !== 'inizio') return;
    p.fase = 'azione'; p.cambiata = false; p.doni = {}; if (p.difesa?.rende) recupera(p, p.difesa.rende);
    p.contro = p.difesa && db.trova('Mosse', p.difesa.mossa).Incastro.match(/^(.+), nel turno dopo$/)?.[1] || ''; // la sola Mossa con cui si contrattacca
    p.difesa = null; p.guardia = p.incalza = p.bonus = 0; p.doppio = false; p.pianoFatto = false; if (p.piano) applicaPiano(S, p);
    if (p.aperto) for (const v of db.avventura.passi[p.passo].prendi) if (v.tipo === 'Entità' && v.sempre && vero(db, p, v.se)) accogli(S, db, p, v.nome);
    const l = p.condizioni.find(c => /perdi Energeni pari/.test(db.trova('Condizioni', c.nome).Effetto)); if (l) paga(S, p, l.v);
    if (p.zona !== 's' || p.edificio) lanciaE20(S, db, p);
    for (const e of [...p.entita]) if (db.trova('Entità', e.nome).Ordine === 'Fulminea') agisce(S, db, p, e);
    // una Reattiva ostile mostra subito che cosa farà, e lo fa a fine turno
    for (const e of p.entita) { const r = db.trova('Entità', e.nome); if (r.Ordine === 'Reattiva' && e.ostile && !e.esausta) { lanciaDado(db, p, e, r); e.riga = fasciaEnt(r, e.dado); e.pronta = true; } }
  },
  fine: fineTurno, riposa,
  vai(S, db, p, a) { // cambiare zona, che è gratis una volta per turno; Percorrere; o l'ostacolo
    if (a.amb && a.amb !== p.amb && !a.edificio) {
      const u = uscite(db, p.amb).find(x => x.a === a.amb); if (!u) return 'Da qui non si va lì.';
      if (u.ost) {
        if (p.zona !== 'i') return `${u.ost.nome}: si supera dalla Zona Impervia.`;
        const serve = db.Collegamenti.find(c => c.Intralcio.includes(u.ost.codice))?.Intralcio.match(/→ (.+?) equipaggiato/)?.[1];
        if (serve) { if (p.equip.Attrezzo?.nome !== serve) return `Serve ${serve} equipaggiato.`; const no = usaAzione(p); return no || arriva(S, db, p, a.amb, 'v'); }
        const ab = abilitaOstacolo(db, p, u.ost); if (!ab) return `Ti manca l'Abilità per ${u.ost.nome}. Con Interiorizzare prendi il suo Istinto.`;
        return conProva(S, db, p, ab, { t: 'ostacolo', amb: a.amb });
      }
      if (p.edificio) return 'Prima esci dall\'edificio.';
      if (p.zona === 's') return 'Dalla Zona di Sosta non si parte. Vai prima in Zona Variante o Impervia.';
    }
    if (a.amb && a.amb !== p.amb && !a.edificio) return conProva(S, db, p, 'Percorrere', { t: 'percorrere', amb: a.amb });
    if (p.fase !== 'azione') return p.fase === 'inizio' ? 'Prima comincia il turno.' : 'Il tuo turno è finito.';
    if (esausto(p)) return 'Sei Esausto: puoi solo riposare.';
    if (p.prova || p.scelta) return 'Prima finisci quello che stai facendo.';
    const ferma = effettoSu(db, p, /Non puoi usare Movimento/); if (ferma) return `${ferma.nome}: non puoi usare Movimento.`;
    if (!a.edificio && !p.edificio && (!Object.hasOwn(ZONE, a.zona) || a.zona === p.zona)) return;
    if (a.edificio && (p.edificio || p.zona !== 's' || !edifici(db, p.amb).some(e => e.Nome === a.edificio))) return 'Si entra dalla Zona di Sosta.';
    if (p.cambiata) return 'Hai già cambiato zona in questo turno. Potrai farlo di nuovo nel prossimo.';
    p.cambiata = true;
    if (p.edificio) { p.scelta = { t: 'zona', amb: p.amb, zone: ['v', 'i', 's'], es: 'AKA' }; return; } // uscendo si sceglie la zona
    arriva(S, db, p, p.amb, a.edificio ? 's' : a.zona, a.edificio || null);
  },
  presenza: (S, db, p, a) => a.verso > 0 && p.entita.some(e => e.id === a.ent && e.dist === 3) ? conProva(S, db, p, 'Presenza', { t: 'presenza', ent: 'lontane', verso: 1 }) : conProva(S, db, p, 'Presenza', { t: 'presenza', ent: a.ent, verso: a.verso < 0 && a.ent !== 'tutte' ? -1 : 1 }),
  conversa(S, db, p, a) {
    const e = p.entita.find(x => x.id === a.ent), l = e && tutte(p).find(n => { const r = db.trova('Abilità', n); return r.Tipo === 'Linguaggio' && r.Nome === db.trova('Entità', e.nome).Linguaggio; });
    if (!l) return e ? `Non hai un Linguaggio che ${e.nome} capisca.` : 'L\'Entità non c\'è più.';
    if (e.dist > 2) return 'Serve la distanza 1 o 2.';
    if (!p.guizzo.some(t => t?.t === 'topic')) return 'Serve un Topic nel Guizzo.';
    return conProva(S, db, p, l, { t: 'conversa', ent: e.id });
  },
  impara(S, db, p, a) {
    const v = db.avventura.insegna[p.insegna?.nome]?.[a.i]; if (!v) return 'Ora non insegna.';
    if (v.sempre) { prendi(S, db, p, v); p.insegna = null; return; }
    const l = tutte(p).find(n => db.trova('Abilità', n).Tipo === 'Linguaggio'); if (!l) return 'Serve un Linguaggio, per esempio il Tremito.';
    return prova(S, db, p, l, { t: 'impara', voce: v });
  },
  interiorizza: (S, db, p, a) => codiciAttivi(db, p).some(c => c.codice === a.codice) ? conProva(S, db, p, 'Interiorizzare', { t: 'interiorizza', codice: a.codice }) : 'Quel codice ora non è attivo.',
  gioca(S, db, p, a) { // carte che si usano da sole
    const r = db.trova('Abilità', a.nome); if (!r) return;
    if (r.Tipo === 'Raccolta') return divieto(db, p, r) || (p.risorse.some(x => x.codice === r.Codice && x.tratt) ? 'Hai già questa risorsa trattata. Usala o lasciala prima di raccoglierne altra.' : conProva(S, db, p, a.nome, { t: 'raccolta' }));
    if (r.Tipo === 'Stile') return p.fase === 'azione' ? prova(S, db, p, a.nome, { t: 'stile' }) : 'Prima comincia il turno.';
    return conProva(S, db, p, a.nome, { t: 'altro' });
  },
  cura(S, db, p, a) {
    const c = p.condizioni.find(x => x.nome === a.cond), i = c && istintoDi(db, db.trova('Condizioni', c.nome).Istinto);
    if (!i || !tutte(p).includes(i.Nome)) return i ? `Ti manca l'Istinto ${i.Nome}. Prendilo con Interiorizzare.` : 'Non ha un Istinto.';
    return conProva(S, db, p, i.Nome, { t: 'cura', cond: c.nome });
  },
  lavora(S, db, p, a) {
    const t = [...p.guizzo, ...p.repertorio].find(x => x?.id === a.topic), o = t?.ricetta && db.trova('Oggetti', t.nome); if (!o) return 'Serve una Ricetta.';
    if (!banchiQui(db, p).some(b => b.Tipo === o.Banco)) return `Serve un Banco di tipo ${o.Banco}.`;
    const ab = tutte(p).find(n => { const r = db.trova('Abilità', n); return r.Tipo === 'Banco' && r.Nota.includes(o.Banco); }); if (!ab) return `Serve l'Abilità per la ${o.Banco}.`;
    if (p.lavoro?.oggetto !== o.Nome) p.lavoro = { oggetto: o.Nome, ing: t.ricetta.map(i => ({ ...i, fatto: null })), aka: false, meno: false };
    if (!p.lavoro.ing.some(i => !i.fatto && nome1(db, i, p))) return 'Ti mancano le risorse: ' + p.lavoro.ing.filter(i => !i.fatto).map(i => i.fam).join(', ') + '.';
    return conProva(S, db, p, ab, { t: 'banco' });
  },
  attacca,
  // Trattare: un'azione al Banco, senza Prova. La risorsa passa all'altro polo e prende l'Essenza che dice la Conoscenza.
  tratta(S, db, p, a) {
    const r = p.risorse.find(x => x.codice === a.codice), t = r && trattamento(db, p, r); if (!t) return 'Ti manca la Conoscenza del trattamento.';
    if (!banchiQui(db, p).some(b => b.Tipo === t.banco)) return `Serve un Banco di tipo ${t.banco}.`;
    const x = t.aiuto && p.risorse.find(k => k !== r && k.n > 0 && (k.fam === t.aiuto || k.nome === t.aiuto)); if (t.aiuto && !x) return `Serve 1 unità di ${t.aiuto}.`;
    const no = usaAzione(p); if (no) return no; if (x) { x.n--; p.risorse = p.risorse.filter(k => k.n > 0); }
    Object.assign(r, { polo: r.polo === 'AK' ? 'KA' : 'AK', ess: t.ess, tratt: true }); scrivi(S, p, `tratta ${r.nome}: ora è ${r.polo} e ${r.ess}`); evento(S, p, { t: 'banco', fam: [r.fam], tot: 1 }); segna(p, 'trattata ' + r.codice);
  },
  colmare(S, db, p) {
    const v = p.prova; if (!v || v.esito === 'AKA') return;
    const d = Math.abs(v.ak - v.ka); if (p.extra + p.energeni < d) return `Servono ${d} Energeni.`;
    const x = Math.min(p.extra, d); p.extra -= x; p.energeni -= d - x; // prima gli Extra, poi i normali
    v.colmata = true; valuta(db, p, v);
  },
  rilancia(S, db, p, a) { const v = p.prova; if (!v || v.cdp) return; const o = v.oggetto && Object.values(p.equip).find(o => o?.nome === v.oggetto); if (o) { o.cariche--; scrivi(S, p, `spende 1 carica di ${o.nome}`); } v.colmata = false; const k = a.dado === 'ka' ? 'ka' : 'ak'; v[k] = tira(facce(v.dadi[k === 'ak' ? 0 : 1])); v.cdp = true; valuta(db, p, v); },
  accetta(S, db, p) { if (p.prova) risolvi(S, db, p); },
  scegli(S, db, p, a) {
    const s = p.scelta; if (!s) return;
    if (s.t === 'zona') { if (s.zone.includes(a.zona)) arriva(S, db, p, s.amb, a.zona, null, s.es); }
    else if (s.t === 'distanza') { const n = +a.n; if (!(s.tra || [1, 2, 3]).includes(n)) return; for (const e of p.entita) if (s.ent === 'tutte') e.dist = Math.max(e.dist, n); else if (e.id === s.ent) e.dist = n; p.scelta = null; }
    else if (s.t === 'congeda') {
      for (const e of p.entita.filter(e => s.ent.includes(e.id) && (a.cosa === 'tutte' || e.id === a.ent))) { via(S, p, e); s.ent = s.ent.filter(x => x !== e.id); }
      if (a.cosa === 'basta' || !s.ent.length) p.scelta = null;
    } else if (s.t === 'stile') { if (s.opz[a.n]) { stile(p, s.opz[a.n]); p.scelta = null; } }
    else if (s.t === 'posto') {
      const i = p.risorse.findIndex(r => r.codice === a.via); if (i < 0 && a.cosa !== 'basta') return;
      p.scelta = null; if (i < 0) return scrivi(S, p, `lascia lì ${nomeTopic(db, s.codice)}`);
      scrivi(S, p, `lascia ${p.risorse[i].nome}`); p.risorse.splice(i, 1); prendiRisorsa(S, db, p, s.codice, s.n);
    } else if (s.t === 'interiorizza') {
      if (s.posa) { // il Topic appena nato entra subito nel Guizzo, al posto di una carta, oppure va nel Repertorio
        const t = p.repertorio.find(x => x.id === s.posa); if (a.cosa === 'guizzo' && ![0, 1].includes(a.i)) return;
        if (a.cosa === 'guizzo' && t) { p.repertorio = p.repertorio.filter(x => x !== t); metti(db, p, a.i, t); }
        s.posa = null; if (s.n < 1) p.scelta = null; return;
      }
      if (a.cosa === 'basta') { p.scelta = null; return; }
      if (s.fatte.includes(a.cosa)) return;
      if (a.cosa === 'topic') { if (topicDi(p, s.codice)?.con.length < 3) return 'Hai già questo Topic.'; const t = daiTopic(S, db, p, s.codice); if (!p.guizzo.includes(t)) s.posa = t.id; }
      else if (a.cosa === 'istinto') { const i = istintoDi(db, s.codice); if (!i) return; daiAbilita(S, db, p, i.Nome); }
      else { const t = nelGuizzo(p, s.codice); if (!t) return topicDi(p, s.codice) ? 'Le Nozioni vanno solo sui Topic nel Guizzo. Questo è nel Repertorio.' : 'Prima serve il Topic.'; t.noz++; }
      s.fatte.push(a.cosa); if (--s.n < 1 && !s.posa) p.scelta = null;
    }
  },
  nozione(S, db, p, a) { const t = p.guizzo[a.i]; if (p.noz > 0 && t?.t === 'topic') { t.noz++; p.noz--; } },
  conoscenza(S, db, p, a) {
    const t = [...p.guizzo].find(x => x?.id === a.topic); if (!t || !p.incasso) return 'Serve un Incasso, con il Topic nel Guizzo.';
    const r = rametto(db, p, t)[a.i]; if (!r || r.presa || r.manca.length) return r?.manca.join(', ');
    p.incasso = false; impara(S, db, p, t, r.testo, r.noz);
  },
  scambia(S, db, p, a) {
    const x = db.Scambi.filter(s => s.Edificio === p.edificio)[a.i]; if (!x) return;
    const t = p.guizzo.find(k => k?.t === 'topic' && (k.codice === x.Topic || x.Topic === 'qualsiasi') && k.noz >= +x.Nozioni); if (!t) return `Servono ${x.Nozioni} Nozioni su ${x.Topic}, nel Guizzo.`;
    if ((p.rep || 0) < num(x['Reputazione'] || 0)) return `Serve Reputazione ${x['Reputazione']}.`;
    const no = usaAzione(p); if (no) return no; let m; evento(S, p, { t: 'scambio', icona: 'nozione', n: +x.Nozioni });
    if ((m = x.Premio.match(/^Raccolta · (.+?) \(/))) { t.noz -= +x.Nozioni; const ab = datiRisorsa(db, codiceDi(db, m[1], 'Risorsa')); if (ab) daiAbilita(S, db, p, ab.Nome); }
    else if ((m = x.Premio.match(/^(.+) (A\d\d)$/))) { t.noz -= +x.Nozioni; ricetta(db, daiTopic(S, db, p, m[2], m[1])); }
    else if ((m = x.Premio.match(/^\S+ «([^»]+)» ([A-Z]\d\d)$/))) { t.noz -= +x.Nozioni; daiTopic(S, db, p, m[2], m[1]); }
    else if ((m = x.Premio.match(/^(.+) A\d\d \(Tier (\d)\)$/))) { t.noz -= +x.Nozioni; daiOggetto(S, db, p, m[1], +m[2]); }
    else if (db.trova('Mosse', x.Premio.split(' (')[0])) { t.noz -= +x.Nozioni; prendi(S, db, p, { tipo: 'Mossa', nome: x.Premio.split(' (')[0] }); }
    else { p.azioni--; p.eventi.pop(); return db.trova('Aspirazioni', x.Premio.split(' (')[0]) ? 'Questa Aspirazione fa parte di un altro tutorial.' : 'Questo scambio si fa a mano.'; }
  },
  // Ogni edificio accetta ogni risorsa, 1 unità alla volta e senza spendere l'azione.
  dona(S, db, p, a) {
    if (!p.edificio) return 'Si dona in un edificio.';
    if (p.fase !== 'azione') return 'Si dona nel tuo turno.';
    const r = p.risorse.find(x => x.codice === a.codice && x.n > 0); if (!r) return;
    const prima = (p.doni ||= {})[r.fam] || 0, ora = p.doni[r.fam] = prima + valore(p, r), k = `${p.edificio} ${r.fam}`; (p.donati ||= {})[k] = (p.donati[k] || 0) + valore(p, r); r.n--; p.risorse = p.risorse.filter(x => x.n > 0);
    const c = db.trova('Edifici', p.edificio)['Comunità']; scrivi(S, p, `dona 1 di ${r.nome} a ${c}`); evento(S, p, { t: 'scambio', codice: r.codice, n: 1 });
    if (graditi(db, p).some(g => g.fam === r.fam && prima < g.valore && ora >= g.valore)) { p.rep = Math.min(5, (p.rep || 0) + 1); scrivi(S, p, `Reputazione +1 con ${c}`); }
  },
  riscuoti(S, db, p, a) {
    const r = p.aspir.includes(a.nome) && db.trova('Aspirazioni', a.nome); if (!r) return;
    p.aspir = p.aspir.filter(x => x !== a.nome); p.fatte.push(a.nome); scrivi(S, p, `completa ${a.nome}`);
    nuova(p, { t: 'aspirazioni', nome: a.nome, fatta: true }); let m;
    if ((m = r.Premio.match(/^A · (.+)/))) daiAbilita(S, db, p, m[1]);
    else if ((m = r.Premio.match(/^M · (.+)/))) prendi(S, db, p, { tipo: 'Mossa', nome: m[1] });
    else if ((m = r.Premio.match(/^O · (.+?) \(Tier (\d)\)/))) daiOggetto(S, db, p, m[1], +m[2]);
    else if ((m = r.Premio.match(/^T · (?:Arcano )?«(.+?)»(?:, con (\d) Nozion)?|Topic Arcano «(.+?)»/))) { const nome = m[1] || m[3], cod = codiceDi(db, nome); if (cod) daiTopic(S, db, p, cod, nome).noz += +(m[2] || 0); }
  },
  // smette di aspettare gli altri: rientra dal giro dopo
  sveglia(S, db, p) { if (p.fase !== 'riposa' || !p.riposo) return; p.svegliato = p.riposo; p.riposo = 0; scrivi(S, p, 'si sveglia senza aspettare gli altri'); },
  guizzo(S, db, p, a) {
    const da = a.da === 'arsenale' ? p.arsenale : p.repertorio, c = da[a.k]; if (!c || ![0, 1].includes(a.i)) return;
    const no = p.guizzo[a.i] && riordina(S, p, 'guizzo'); if (no) return no; // riempire un posto vuoto è gratis
    da.splice(a.k, 1); metti(db, p, a.i, c);
  },
  // La mano come la si vuole: vale dal prossimo «Comincia», oppure subito se si risponde alla domanda di inizio turno.
  piano(S, db, p, a) {
    const nomi = v => (Array.isArray(v) ? v : []).filter(n => typeof n === 'string').slice(0, 60); if (a.ora && !p.liberi?.conscio && (p.fase !== 'azione' || p.azioni)) return 'Le carte si cambiano a inizio turno.';
    p.piano = { mano: [...new Set(nomi(a.mano))].slice(0, 7), via: nomi(a.via) }; if (a.ora) { const no = applicaPiano(S, p); if (no) p.piano = null; return no; }
    const v = pianoDi(p); if (v.mano.join() === p.mano.join()) p.piano = null;
  },
  carica(S, db, p, a) { const o = p.equip[a.cat]; if (!o || o.cariche < 1) return; o.cariche--; scrivi(S, p, `spende 1 carica di ${o.nome}`); },
  ricarica(S, db, p, a) {
    const o = p.equip[a.cat], c = o && ricaricaCon(db, p, o), r = c && p.risorse.find(r => r.nome === c.risorsa); if (p.fase !== 'azione') return 'Si ricarica nel tuo turno.';
    if (!c?.sa) return 'Non sai ancora come ricaricarlo.'; if (!r) return `Serve 1 unità di ${c.risorsa}.`; if (o.cariche >= o.tier - o.danni) return 'Ha già tutte le cariche.';
    o.cariche++; r.n--; p.risorse = p.risorse.filter(r => r.n > 0); scrivi(S, p, `ricarica ${o.nome} con 1 ${r.nome}`); evento(S, p, { t: 'scambio', codice: r.codice, n: 1 });
  },
  lascia(S, db, p, a) { const r = p.risorse.find(r => r.codice === a.codice); if (a.uno && r?.n > 1) { r.n--; return; } p.risorse = p.risorse.filter(r => r.codice !== a.codice); },
  // Regola del cartone: ogni numero si può correggere a mano. Lo legge tutto il tavolo nel diario.
  ritocca(S, db, p, a) {
    const d = a.d > 0 ? 1 : -1, campi = { energeni: [0, spazioEn(p)], extra: [0, 4], fatica: [0, 8], ak: [0, 4], ka: [0, 4] };
    if (campi[a.k]) { p[a.k] = lim(p[a.k] + d, ...campi[a.k]); p.energeni = Math.min(p.energeni, spazioEn(p)); if (a.k === 'fatica' && p.fatica < 5) p.sfinito = false; }
    else if (a.k === 'cond') { const c = p.condizioni.find(x => x.nome === a.id); if (c) { c.v = Math.min(6, c.v + d); p.condizioni = p.condizioni.filter(x => x.v > 0); } }
    else if (a.k === 'noz') { const t = p.guizzo.find(x => x?.id === a.id); if (t?.t === 'topic') t.noz = Math.max(0, t.noz + d); }
    else if (a.k === 'risorsa') { const r = p.risorse.find(x => x.codice === a.id); if (r) r.n = lim(r.n + d, 0, 6); }
    else if (['dist', 'paz', 'danni', 'nero'].includes(a.k)) { const e = p.entita.find(x => x.id === a.id); if (e) e[a.k] = lim(e[a.k] + d, a.k === 'dist' ? 1 : 0, a.k === 'dist' ? 3 : 12); }
    else if (a.k === 'via') { const e = p.entita.find(x => x.id === a.id); if (e) via(S, p, e, 'tolta a mano'); return; }
    else return;
    scrivi(S, p, `corregge a mano: ${a.k} ${d > 0 ? '+1' : '−1'}`);
  },
};
function conProva(S, db, p, carta, per) {
  if (p.prova || p.scelta) return 'Finisci prima la Prova in corso.';
  if (!tutte(p).includes(carta)) return `Ti manca la carta ${carta}.`;
  const prima = [p.azioni, p.extra], no = usaAzione(p); if (no) return no;
  const err = prova(S, db, p, carta, per); if (err) [p.azioni, p.extra] = prima;
  return err;
}

// Ci si siede prima che la partita cominci, oppure quando chi ospita ha finito i passi obbligati.
export const aperta = (S, db) => S.attesa || S.giocatori[S.ordine[0]].passo >= db.avventura.ingresso;
export const alza = (S, id) => { delete S.giocatori[id]; S.ordine = S.ordine.filter(x => x !== id); }; // solo nella sala d'attesa
// Entra al tavolo, massimo 4 giocatori.
export function siede(S, db, id, nome) {
  if (S.giocatori[id]) return; if (S.ordine.length > 3) return 'Il tavolo è pieno: 4 giocatori.';
  S.giocatori[id] = giocatore(S, id, String(nome || '').trim().slice(0, 20) || 'Viticcio', db.avventura.partenza); S.ordine.push(id); dote(S, db, S.giocatori[id]); scrivi(S, S.giocatori[id], 'si siede al tavolo'); segui(S, db, S.giocatori[id]);
}
// Un tutorial avanzato comincia con le carte che servono, riposati e in Zona di Sosta. Chi ha già qualcosa lo tiene.
function dote(S, db, p) {
  const a = db.avventura; if (!a.dote) return;
  Object.assign(p, { amb: a.partenza, zona: 's', edificio: null, energeni: 8, extra: 4, maxExtra: 4, fatica: 0, sfinito: false, condizioni: [], entita: [], dormito: true, rep: Math.max(p.rep || 0, a.rep), luoghi: [...new Set([...p.luoghi, a.partenza, ...db.Ambienti.filter(x => x._Base === 'SI').map(x => x.Numero)])] });
  for (const v of a.dote) if (v.tipo !== 'Oggetto' || !p.equip[db.trova('Oggetti', v.nome).Categoria]) prendi(S, db, p, v);
  if (p.equip.Attrezzo && !p.equip.Attrezzo.essenze?.length) p.equip.Attrezzo.essenze = ['Secca', 'Volatile', 'Calda']; // il Bastone del tutorial base
  p.nuove = []; p.riordinato = false; p.liberi = {};
}
// Stessi personaggi, avventura nuova. Il db è già quello dell'avventura nuova.
export function capitolo(S, db) {
  S.avventura = db.avventura.file; S.gara = null; const sue = Object.keys(db.avventura.aspirazioni);
  for (const p of Object.values(S.giocatori)) {
    Object.assign(p, { passo: 0, aperto: false, spunte: [], dati: [], usati: [], visti: [], segni: [], donati: {}, fase: 'inizio', azioni: 0, riposo: 0, svegliato: 0, ferite: {}, prova: null, scelta: null, colpi: null, difesa: null, insegna: null, incasso: false, noz: 0, lavoro: null, piano: null, gara: null,
      aspir: p.aspir.filter(x => sue.includes(x)), fatte: p.fatte.filter(x => !sue.includes(x)) });
    dote(S, db, p);
  }
  scrivi(S, null, `Comincia: ${db.avventura.titolo}`); for (const p of Object.values(S.giocatori)) segui(S, db, p);
}
export const finito = (db, p) => p.passo === db.avventura.passi.length - 1 && compiti(db, p).every(c => c.fatto);
// La gara di cucina: si apre quando tutti sono pronti e si chiude al terzo avanzamento del Ciclo.
const PUNTI = o => [[o.tier, `Tier ${o.tier}`], [o.essenze.includes('Soave') ? 3 : 0, 'Essenza Soave'], [o.ing?.includes('R10') ? 2 : 0, 'Polline Dorato'], [o.essenze.includes('Calda') ? -3 : 0, 'Essenza Calda']].filter(([n]) => n);
function gara(S, db) {
  const [prima, piatto] = db.avventura.gara.split(' → '), G = Object.values(S.giocatori); if (!piatto || !G.length) return;
  if (!S.gara && G.every(p => p.fatte.includes(prima)) && G.some(p => !p.segni.includes('presentato'))) { S.gara = { fine: (S.cicli || 0) + 3 }; scrivi(S, null, 'La gara di cucina comincia'); }
  G.forEach(p => { p.gara = S.gara ? S.gara.fine - (S.cicli || 0) : null; }); if (!S.gara || S.gara.fine > (S.cicli || 0)) return;
  const righe = G.map(p => { const o = p.equip.Nutriente, si = o?.nome === piatto && p.amb === '#07'; return { p, nome: p.nome, voci: si ? PUNTI(o) : [], si, k: o?.k || 0 }; }); S.gara = null;
  if (G.length < 2) righe.push({ nome: 'Pollone', voci: [[3, 'Tier 3'], [2, 'Polline Dorato'], [-3, 'Essenza Calda']], si: true, k: 0 }); // da soli si gareggia con il piatto fisso di Pollone
  for (const x of righe) x.tot = x.voci.reduce((a, [n]) => a + n, 0);
  righe.sort((a, b) => b.si - a.si || b.tot - a.tot || a.k - b.k); const primo = righe[0];
  for (const x of righe) if (x.p) {
    const vince = x === primo; if (x.si) { delete x.p.equip.Nutriente; segna(x.p, 'presentato'); x.p.rep = Math.min(5, (x.p.rep || 0) + (vince ? 3 : 1)); if (vince) { segna(x.p, 'vittoria'); ricetta(db, daiTopic(S, db, x.p, 'A09', 'Bulbo al Tepore')); } }
    nuova(x.p, { t: 'gara', vince, si: x.si, righe: righe.map(({ nome, voci, tot, si }) => ({ nome, voci, tot, si })) });
  }
  G.forEach(p => { p.gara = null; }); scrivi(S, null, `Vince ${primo.nome} con ${primo.tot} punti`);
}
export const forzaGiro = (S, db) => { Object.values(S.giocatori).forEach(p => { p.riposo = 0; }); giroNuovo(S, db, true); };
// Il nome della meccanica che un'azione usa. «Guidami» la spiega solo finché non è stata usata una volta.
function meccanica(db, p, a) {
  if (a.t === 'vai') return 'vai ' + (a.edificio ? 'edificio' : a.amb && a.amb !== p.amb ? (uscite(db, p.amb).find(u => u.a === a.amb)?.ost ? 'ostacolo' : 'ambiente') : p.edificio ? 'fuori' : 'zona');
  if (a.t === 'scegli') return `scegli ${p.scelta?.t} ${p.scelta?.t === 'interiorizza' ? a.cosa : ''}`;
  return a.t + (a.t === 'presenza' && a.verso < 0 ? ' verso' : a.t === 'fine' && a.recupero ? ' recupero' : '');
}
export const usata = (db, p, a) => !!p.usate?.includes(meccanica(db, p, a));
// Unico punto d'ingresso: arriva dalla rete, quindi accetta solo azioni note e solo sul giocatore che le manda.
export function agisci(S, db, id, a) {
  if (S.attesa) return 'La partita non è ancora cominciata.';
  const p = S.giocatori[id]; if (!p || !a || !Object.hasOwn(AZIONI, a.t)) return 'Azione sconosciuta.';
  const k = meccanica(db, p, a), no = AZIONI[a.t](S, db, p, a) || undefined; if (!no && !(p.usate ||= []).includes(k)) p.usate.push(k);
  for (const g of Object.values(S.giocatori)) segui(S, db, g);
  if (db.avventura.gara) { gara(S, db); for (const g of Object.values(S.giocatori)) segui(S, db, g); }
  return no;
}

/* ---------- avventura guidata ---------- */

// Le condizioni scritte nell'avventura: «amb #00 e zona s», «topic L04 1 o ricetta A07», «non dormito».
export function vero(db, p, se) {
  if (!se) return true;
  if (se.includes(' o ')) return se.split(' o ').some(x => vero(db, p, x));
  if (se.includes(' e ')) return se.split(' e ').every(x => vero(db, p, x));
  if (se.startsWith('non ')) return !vero(db, p, se.slice(4));
  const [, k, resto = ''] = se.trim().match(/^(\S+)(?: (.+))?$/), [, x, num = ''] = resto.match(/^(.*?)(?: (\d))?$/), topic = [...p.guizzo, ...p.repertorio].filter(t => t?.codice === x);
  switch (k) {
    case 'amb': return p.amb === x;
    case 'zona': return !p.edificio && p.zona === x;
    case 'edificio': return x ? p.edificio === x : !!p.edificio;
    case 'stato': return p.luoghi.includes(x);
    case 'ha': return tutte(p).includes(resto) || p.onirux.includes(resto);
    case 'topic': return topic.length > 0 && topic.reduce((s, t) => s + t.noz, 0) >= +num;
    case 'guizzo': return p.guizzo.some(t => t?.codice === x);
    case 'repertorio': return p.repertorio.some(t => !x || t.codice === x);
    case 'conosce': return topic.some(t => t.con.length > 0);
    case 'ricetta': return topic.some(t => t.ricetta);
    case 'risorsa': return p.risorse.some(r => r.codice === x && r.n >= (+num || 1));
    case 'entita': return p.entita.some(e => (!x || e.nome === x) && e.dist <= (+num || 3));
    case 'oggetto': return Object.values(p.equip).some(o => o?.nome === x && o.tier >= +num);
    case 'fatto': return p.fatte.includes(resto);
    case 'aspira': return p.aspir.includes(resto);
    case 'fase': return p.fase === x;
    case 'agito': return p.azioni > 0;
    case 'prova': return !!p.prova && (!x || p.prova.carta === resto);
    case 'scelta': return !!p.scelta && (!x || p.scelta.t === x);
    case 'colmare': return !!p.prova && p.prova.esito !== 'AKA' && p.extra + p.energeni >= Math.abs(p.prova.ak - p.prova.ka);
    case 'incasso': return p.incasso;
    case 'insegna': return p.insegna?.nome === resto;
    case 'fuga': return p.segni.includes(se.trim());
    case 'dormito': return p.dormito;
    case 'esausto': return esausto(p);
    case 'condizione': return x ? p.condizioni.some(c => c.nome === resto) : p.condizioni.length > 0;
    case 'bloccato': return p.condizioni.some(c => blocca(db, c.nome));
    case 'ostacolo': return p.zona === 'i' && !p.edificio && uscite(db, p.amb).some(u => u.ost);
    case 'energeni': return p.energeni <= +resto;
    case 'mossa': return x ? [...p.guizzo, ...p.arsenale].some(c => c?.t === 'mossa' && c.nome === resto) : p.guizzo.some(c => c?.t === 'mossa');
    case 'esausta': case 'incassato': case 'trattata': case 'difesa': case 'presentato': case 'vittoria': return p.segni.includes(se.trim());
    case 'sa': return conoscenze(p).some(c => c.includes(resto));
    case 'conoscenze': return topic.reduce((n, t) => n + t.con.length, 0) >= +num;
    case 'ciclo': return p.ciclo === resto;
    case 'famiglia': return p.risorse.some(r => r.fam === x && r.n >= (+num || 1));
    case 'donato': return (p.donati?.[x] || 0) >= +num;
    case 'rep': return (p.rep || 0) >= +resto;
    case 'gara': return !!p.gara;
    case 'ostile': return p.entita.some(e => e.ostile);
    default: throw Error(`Avventura: non conosco la condizione «${se}».`);
  }
}
const blocca = (db, nome) => /Non puoi/.test(db.trova('Condizioni', nome).Effetto);
// Il risultato che l'avventura vuole per questo lancio, o niente.
function forza(db, p, cosa) {
  const passo = db.avventura.passi[p.passo];
  for (const [i, d] of passo.dadi.entries()) {
    const k = p.passo + 'd' + i;
    if (d.cosa !== cosa || (d.una && p.usati.includes(k)) || !vero(db, p, d.se)) continue;
    if (d.una) p.usati.push(k);
    return d.valore;
  }
}
// Fa entrare un'Entità dell'avventura anche se l'area è piena.
function accogli(S, db, p, nome) {
  for (const e of [...p.entita]) if (e.sfida && e.esausta) via(S, p, e); // lo Sfidante battuto lascia il posto al prossimo
  if (p.entita.some(e => e.nome === nome)) return;
  if (p.entita.length > 2) via(S, p, p.entita.filter(e => !e.ostile).sort((a, b) => b.dist - a.dist)[0] || p.entita[0]);
  entra(S, db, p, nome);
}
const avanza = (db, p) => { if (p.passo < db.avventura.passi.length - 1) { p.passo++; p.aperto = false; } };
const QUI = /^(amb|zona|edificio|entita) /; // «essere lì» vale solo mentre ci sei: se te ne vai il compito si riapre
// Dopo ogni azione: consegna carte e Letture del passo, spunta i compiti, riscuote le Aspirazioni, passa al passo dopo.
function segui(S, db, p) {
  p.ciclo = db.Ciclo[S.fase].Fase;
  for (let giri = 0; giri < 12; giri++) {
    const n = p.passo, P = db.avventura.passi[n], una = (k, se) => !p.dati.includes(n + k) && vero(db, p, se) && p.dati.push(n + k); p.aperto = true;
    P.letture.forEach((l, i) => { if (una('l' + i, l.se)) nuova(p, { t: 'lettura', n, i }); });
    P.prendi.forEach((v, i) => { if (una('p' + i, v.se)) v.tipo === 'Entità' ? accogli(S, db, p, v.nome) : prendi(S, db, p, v); });
    const spunta = (k, c) => { c.forEach((x, i) => { const si = vero(db, p, x.se), gia = p.spunte.includes(k + i); if (si && !gia) p.spunte.push(k + i); else if (!si && gia && QUI.test(x.se)) p.spunte = p.spunte.filter(y => y !== k + i); }); return c.length > 0 && c.every((x, i) => p.spunte.includes(k + i)); };
    for (const a of [...p.aspir]) if (spunta(a, db.avventura.aspirazioni[a] || [])) AZIONI.riscuoti(S, db, p, { nome: a });
    if (!spunta(n + 'c', P.compiti) || n === db.avventura.passi.length - 1) return;
    avanza(db, p);
  }
}
// I banner della guida che valgono adesso: quelli del passo, poi le meccaniche incontrate per la prima volta.
export const guida = (db, p) => [[p.passo + 'g', db.avventura.passi[p.passo].guida], ['m', db.avventura.meccaniche]]
  .flatMap(([pre, v]) => v.map((g, i) => ({ ...g, k: pre + i })).filter(g => !p.visti.includes(g.k) && vero(db, p, g.se)));
export const compiti = (db, p) => db.avventura.passi[p.passo].compiti.map((c, i) => ({ ...c, fatto: p.spunte.includes(p.passo + 'c' + i) }));
export const compitiAsp = (db, p, a) => (db.avventura.aspirazioni[a] || []).map((c, i) => ({ ...c, fatto: p.fatte.includes(a) || p.spunte.includes(a + i) }));

/* ---------- quando si può usare una carta ---------- */

export function requisiti(db, p, nome) {
  const r = db.trova('Abilità', nome), v = [{ ok: p.fase === 'azione', testo: 'nel tuo turno' }, { ok: !p.azioni || p.extra > 0, testo: p.azioni ? '1 Energeno Extra per la seconda azione' : 'azione libera' }];
  const cond = effettoSu(db, p, new RegExp('Non puoi usare ' + r.Categoria)); if (cond && r.Tipo !== 'Istinto') v.push({ ok: false, testo: `${cond.nome} blocca ${r.Categoria}` });
  const vicina = p.entita.some(e => e.dist < 3), agg = (ok, testo) => v.push({ ok: !!ok, testo });
  if (nome === 'Presenza') agg(p.entita.length, "un'Entità nella tua area");
  else if (nome === 'Interiorizzare') agg(codiciAttivi(db, p).length, 'un codice in vista');
  else if (r.Tipo === 'Raccolta') { const no = divieto(db, p, r); agg(!no, no.startsWith('Si raccoglie') ? r.Nota : no || r.Nota); }
  else if (r.Tipo === 'Linguaggio') { agg(p.entita.some(e => e.dist < 3 && db.trova('Entità', e.nome).Linguaggio === nome), `un'Entità ingaggiata che capisca ${nome}`); agg(p.guizzo.some(t => t?.t === 'topic'), 'un Topic nel Guizzo'); }
  else if (r.Tipo === 'Istinto' && r.Codice[0] === 'S') agg(p.condizioni.some(c => db.trova('Condizioni', c.nome).Istinto === r.Codice), `una Condizione ${nome}`);
  else if (r.Tipo === 'Istinto') agg(p.zona === 'i' && uscite(db, p.amb).some(u => u.ost?.codice === r.Codice), `un ostacolo ${nome}, dalla Zona Impervia`);
  else if (r.Tipo === 'Banco') { agg(banchiQui(db, p).some(b => r.Nota.includes(b.Tipo)), r.Nota); agg([...p.guizzo, ...p.repertorio].some(t => t?.ricetta), 'una Ricetta'); }
  else if (r.Tipo === 'Stile') agg(vicina, "un'Entità ingaggiata");
  return v;
}
// Le carte che sbloccano la situazione: l'Istinto o l'Abilità giusta, altrimenti Interiorizzare per prenderla.
export function utili(db, p) {
  const out = new Set(), ha = n => tutte(p).includes(n), o = i => out.add(i && ha(i) ? i : 'Interiorizzare');
  for (const c of p.condizioni) if (blocca(db, c.nome) || somma(db, p) > 3) { const cod = db.trova('Condizioni', c.nome).Istinto; if (cod) o(istintoDi(db, cod)?.Nome); }
  if (p.zona === 'i' && !p.edificio) for (const u of uscite(db, p.amb)) if (u.ost && istintoDi(db, u.ost.codice)) o(abilitaOstacolo(db, p, u.ost));
  return [...out].filter(ha);
}
