// @ts-nocheck: JavaScript senza tipi, perché il gioco non si compila
// «Guidami»: dalla situazione e dal primo compito aperto ricava la prossima cosa da toccare. Non cambia mai la partita.
import * as M from './motore.js';

const NOMI = { v: 'Zona Variante', i: 'Zona Impervia', s: 'Zona di Sosta' };
const ha = (p, n) => p.mano.includes(n) || p.slot === n, possiede = (p, n) => ha(p, n) || p.onirux.includes(n);
const topic = (p, c) => [...p.guizzo, ...p.repertorio].filter(t => t?.codice === c).sort((a, b) => b.noz - a.noz)[0];
const vicine = p => p.entita.filter(e => e.dist < 3);

// Un suggerimento: l'azione a cui porta e i tocchi per arrivarci. f apre un foglio, a è un'azione, g un nome data-g, presa una carta dell'Onirux.
const s = (a, ...passi) => ({ a, passi });
const apri = (f, testo) => ({ f, testo }), tocca = (a, testo) => ({ a, testo });
const carta = n => apri(['carta', n], `Tocca la carta ${n}.`);

const quasiPieno = p => p.energeni >= Math.min(7, M.spazioEn(p)); // il tavolo non propone il recupero
const fine = (p, testo = 'Tocca «Fine turno».') => {
  const lotta = p.entita.some(e => (e.ostile || e.sfida) && !e.esausta), recupero = !quasiPieno(p) && (lotta ? (p.fatica < 3 && M.secondaFila(p) < 5) || M.secondaFila(p) + p.extra < 1 : (p.fatica < 4 && (p.energeni < 4 || M.secondaFila(p) < 1)) || p.energeni + p.extra < 1), a = recupero ? { t: 'fine', recupero } : { t: 'fine' };
  return s(a, { g: 'turno', testo }, tocca(a, recupero ? 'Tocca SÌ. Lanci un D12 e recuperi Energeni, in cambio di 1 Fatica.' : 'Tocca NO. Hai abbastanza Energeni.'));
};
const attendi = (p, testo) => p.fase === 'inizio' ? s({ t: 'inizia' }, tocca({ t: 'inizia' }, 'Tocca «Comincia».')) : fine(p, testo);

// La carta serve in mano: se è nell'Onirux si scambia con una che adesso non serve.
function conCarta(db, p, n, poi) {
  if (ha(p, n)) return poi();
  if (!p.onirux.includes(n)) return null;
  const v = M.pianoDi(p); if (v.mano.includes(n)) return attendi(p, `Tocca «Fine turno». Dal prossimo turno avrai ${n} in mano.`);
  const peso = c => { const r = db.trova('Abilità', c); return r.Tipo === 'Base' ? 9 : r.Tipo === 'Raccolta' && p.risorse.some(x => x.codice === r.Codice) ? 0 : /^S/.test(r.Codice) ? 1 : r.Tipo === 'Linguaggio' ? 2 : 3; };
  const via = v.mano.length > 6 ? [...v.mano].sort((a, b) => peso(a) - peso(b))[0] : '';
  return s({ t: 'piano', mano: via ? v.mano.map(c => c === via ? n : c) : [...v.mano, n], via: [...v.onirux.filter(c => c !== n), ...(via ? [via] : [])], ora: !!p.liberi?.conscio },
    apri(['onirux'], `${n} è nell'Onirux. Tocca il mazzo verde accanto alla mano.`), { presa: n, testo: `Tocca ${n}.` }, { presa: via || '+mano', tenendo: n, testo: via ? `Ora tocca ${via}, così si scambiano.` : 'Tocca «Sposta qui», sotto la mano.' });
}
const interiorizza = (db, p, codice, da) => conCarta(db, p, 'Interiorizzare', () => s({ t: 'interiorizza', codice }, carta('Interiorizzare'), tocca({ t: 'interiorizza', codice }, `Scegli il codice ${codice}, ${da || M.codiciAttivi(db, p).find(c => c.codice === codice)?.da}.`)));

/* ---------- spostarsi ---------- */

const istinto = (db, cod) => db['Abilità'].find(a => a.Tipo === 'Istinto' && a.Codice === cod)?.Nome;
const attrezzo = (db, ost) => db.Collegamenti.find(c => ost.codice && c.Intralcio.includes(ost.codice))?.Intralcio.match(/→ (.+?) equipaggiato/)?.[1];
// L'Abilità posseduta che supera un ostacolo, anche se è nell'Onirux.
const chiave = (db, p, ost) => [...p.mano, p.slot, ...p.onirux].find(n => n && db.trova('Abilità', n).Effetto.includes(`ostacolo ${ost.nome}`));
// Le tappe più corte da qui. Si passa solo dagli ostacoli che hanno un Istinto o un attrezzo in questa avventura, o che si sanno già superare.
function strada(db, p, va) {
  const da = p.amb;
  const prima = { [da]: null }, coda = [da];
  while (coda.length) {
    const x = coda.shift(); if (va(x)) { const v = []; for (let y = x; y !== da; y = prima[y]) v.unshift(y); return v; }
    for (const u of M.uscite(db, x)) if (!(u.a in prima) && (!u.ost || attrezzo(db, u.ost) || db.trova('Abilità', istinto(db, u.ost.codice))?._Base === 'SI' || chiave(db, p, u.ost))) { prima[u.a] = x; coda.push(u.a); }
  }
  return null;
}
const zona = (p, z) => p.edificio ? s({ t: 'vai' }, tocca({ t: 'vai' }, `Tocca «Esci». Torni nelle zone dell'ambiente.`)) : s({ t: 'vai' }, { g: 'zona-' + z, testo: `Tocca la ${NOMI[z]}. Usi Percorrere per arrivarci.` });
const spostati = (db, p, z) => conCarta(db, p, 'Percorrere', () => ({ ...zona(p, z), zona: z }));
// Porta in un ambiente e in una zona. Restituisce null quando ci sei già.
function vai(db, p, va, z) {
  if (typeof va === 'string') { const n = va; va = x => x === n; }
  if (va(p.amb)) return p.edificio || (z && p.zona !== z) ? spostati(db, p, z || 's') : null;
  const v = strada(db, p, va); if (!v) return attendi(p);
  const amb = v[0], nome = db.amb(amb).Nome, ost = M.uscite(db, p.amb).find(u => u.a === amb).ost, serve = ost ? 'i' : 'v'; // dalla Sosta non si parte; gli ostacoli si superano solo dall'Impervia
  if (ost && attrezzo(db, ost) && p.equip.Attrezzo?.nome !== attrezzo(db, ost)) return oggetto(db, p, attrezzo(db, ost));
  if (p.edificio || (ost ? p.zona !== 'i' : !['v', 'i'].includes(p.zona))) return spostati(db, p, serve);
  const passa = () => s({ t: 'vai', amb }, apri(['mappa'], `Tocca la mappa. Devi andare in: ${nome}.`), apri(['ambiente', amb], `Tocca ${nome}.`), tocca({ t: 'vai', amb }, `Tocca ${nome}${ost ? `. Superi l'ostacolo ${ost.nome}` : ''}.`));
  if (!ost) return conCarta(db, p, 'Percorrere', passa);
  if (attrezzo(db, ost)) return passa();
  const i = chiave(db, p, ost) || istinto(db, ost.codice);
  return possiede(p, i) ? conCarta(db, p, i, passa) : interiorizza(db, p, ost.codice);
}
function entra(db, p, nome) {
  if (p.edificio === nome) return null;
  const amb = db.trova('Edifici', nome).Ambiente.match(/#\d\d/)[0];
  return vai(db, p, amb, 's') || conCarta(db, p, 'Percorrere', () => s({ t: 'vai', edificio: nome }, tocca({ t: 'vai', edificio: nome }, `Tocca ${nome}, accanto alle zone.`)));
}

/* ---------- ottenere le cose ---------- */

function avvicina(db, p, e, fino) {
  if (e.dist <= fino) return null;
  const a = { t: 'presenza', ent: e.id, verso: -1 }; return conCarta(db, p, 'Presenza', () => ({ ...s(a, apri(['ent', e.id], `Tocca ${e.nome}.`), tocca(a, 'Tocca «Avvicinati».')), fino }));
}
// Dove si trova un'Entità: dove la mette l'avventura, altrimenti dove l'E20 la fa entrare.
function cerca(db, p, nome) {
  const se = db.avventura.passi.slice(p.passo).concat(db.avventura.passi).flatMap(x => x.prendi).find(v => v.tipo === 'Entità' && v.nome === nome)?.se, casa = se?.match(/edificio (\w+)/)?.[1], ora = se?.split(' o ').find(x => !/ciclo/.test(x) || x.includes('ciclo ' + p.ciclo)), qui = n => new RegExp(`\\b${nome.slice(0, -1)}`);
  if (casa) return entra(db, p, casa) || attendi(p, `Tocca «Fine turno». ${nome} arriva all'inizio di un turno.`);
  if (se && !ora) return passaTempo(db, p);
  const amb = ora?.match(/amb (#\d\d)/)?.[1]; if (amb) return vai(db, p, amb) || attendi(p, `Tocca «Fine turno». ${nome} arriva all'inizio di un turno.`);
  const v = x => (x['Zona Variante'].includes('Mestiere dell\'ambiente: ' + nome) || [1, 2, 3, 4].some(i => qui().test(db.trova('Biomi', M.bioma(db, { amb: x.Numero, zona: 'v' }))[`Variante ${i}`]))) && x.Numero;
  return (!se && db.Ambienti.some(v) && vai(db, p, n => !!v(db.amb(n)), 'v')) || attendi(p, `Tocca «Fine turno». ${nome} arriva all'inizio di un turno.`);
}
// Riposa quanto serve per arrivare alla fase del Ciclo cercata, o soltanto per far passare il tempo.
function passaTempo(db, p, fase, dove) {
  const n = db.Ciclo.length, i = db.Ciclo.findIndex(c => c.Fase === p.ciclo), d = fase ? (db.Ciclo.findIndex(c => c.Fase === fase) - i + n) % n : 1, lungo = d === 2 || (d === 3 && p.fatica > 3);
  return dormi(db, p, dove, lungo);
}
const insegna = (db, v) => Object.entries(db.avventura.insegna).find(([, x]) => x.some(v))?.[0];
function lezione(db, p, nome, v) {
  const e = p.entita.find(x => x.nome === nome && !x.ostile); if (!e) return cerca(db, p, nome);
  if (p.insegna?.id === e.id) { const a = { t: 'impara', i: db.avventura.insegna[nome].findIndex(v) }; return s(a, apri(['ent', e.id], `${nome} vuole insegnarti qualcosa. Toccala.`), tocca(a, 'Tocca quello che vuoi imparare.')); }
  return avvicina(db, p, e, 2) || attendi(p, `Tocca «Fine turno». Poi ${nome} agisce e può insegnarti qualcosa.`);
}
function parla(db, p, codice, serve = manchevole(db, p, codice)) {
  const capisce = e => { const l = db.trova('Entità', e.nome).Linguaggio; return !e.ostile && possiede(p, l) && l; }, e = p.entita.filter(capisce).sort((a, b) => a.dist - b.dist)[0];
  if (!topic(p, codice)) return prendiTopic(db, p, codice, 0);
  if (serve?.['Altro Topic']) { const altro = db.Rametti.find(k => k.Topic === serve['Altro Topic']).Codice, n = +serve['Nozioni altro'] || 0, t = topic(p, altro); if (!t || t.noz < n) return prendiTopic(db, p, altro, n); const no = [t, topic(p, codice)].map(x => nelGuizzo(p, x)).find(Boolean); if (no) { if (no.a.t === 'guizzo') no.a.i = [0, 1].find(i => ![altro, codice].includes(p.guizzo[i]?.codice)); return no; } }
  if (!e) { const n = insegna(db, v => v.codice === codice) || db.avventura.passi[p.passo].prendi.find(v => v.tipo === 'Entità' && possiede(p, db.trova('Entità', v.nome).Linguaggio))?.nome; return n ? cerca(db, p, n) : p.edificio ? vai(db, p, p.amb, 'v') : vai(db, p, x => /Mestiere/.test(db.amb(x)['Zona Variante']), 'v') || attendi(p, 'Tocca «Fine turno». Aspetta qualcuno con cui parlare.'); }
  return avvicina(db, p, e, 2) || nelGuizzo(p, topic(p, codice)) || conCarta(db, p, capisce(e), () => s({ t: 'conversa', ent: e.id }, tocca({ t: 'conversa', ent: e.id }, `Tocca il fumetto sotto ${e.nome}.`)));
}
function nelGuizzo(p, c) {
  if (p.guizzo.includes(c)) return null;
  const da = c.t === 'mossa' ? 'arsenale' : 'repertorio', k = p[da].indexOf(c), vuoto = p.guizzo.indexOf(null), i = vuoto >= 0 ? vuoto : c.t === 'mossa' ? 1 : 0, a = { t: 'guizzo', i, da, k };
  if (vuoto < 0 && !p.riordinato && !p.liberi?.guizzo && p.energeni + p.extra < 1) return attendi(p);
  if (!['inizio', 'azione'].includes(p.fase)) return attendi(p);
  return s(a, apri(['mazzo', da], `Tocca ${da === 'arsenale' ? "l'Arsenale" : 'il Repertorio'}.`), tocca(a, `Porta ${c.nome} nel Guizzo.`));
}
function prendiTopic(db, p, codice, n) {
  if (M.codiciAttivi(db, p).some(c => c.codice === codice) && possiede(p, 'Interiorizzare')) return (n && topic(p, codice) && !M.nelGuizzo(p, codice) && nelGuizzo(p, topic(p, codice))) || interiorizza(db, p, codice);
  if (!possiede(p, 'Interiorizzare')) { const v = x => x.codice === codice, m = insegna(db, v); if (m) return lezione(db, p, m, v); }
  const banco = (db.Banchi || []).find(b => M.codiceDi(db, b.Nome) === codice), casa = banco && db.Edifici.find(e => banco.Dove.includes(e.Nome));
  if (casa) return entra(db, p, casa.Nome) || interiorizza(db, p, codice);
  if (codice[0] === 'E') { const n = db['Entità'].find(e => M.codiceDi(db, e.Nome, 'Entità') === codice).Nome, e = p.entita.find(x => x.nome === n); return e ? avvicina(db, p, e, 2) || attendi(p) : cerca(db, p, n); }
  if (codice[0] === 'R') return raccogli(db, p, codice);
  if (codice[0] === 'C') { const e = M.edifici(db, p.amb)[0]; return e ? entra(db, p, e.Nome) : vai(db, p, x => M.edifici(db, x).length > 0, 's'); }
  if (banco) return vai(db, p, x => banco.Dove.includes(x) || banco.Dove.startsWith('Retro'), 's') || interiorizza(db, p, codice);
  const qui = (x, z) => M.codiceDi(db, M.bioma(db, { amb: x, zona: z }), 'Luogo') === codice;
  return strada(db, p, x => qui(x, 's')) ? vai(db, p, x => qui(x, 's'), p.zona === 'i' ? 'v' : '') || interiorizza(db, p, codice) : vai(db, p, x => qui(x, 'i'), 'i') || attendi(p);
}
function scambio(db, p, x) {
  const n = +x.Nozioni, t = topic(p, x.Topic), i = db.Scambi.filter(k => k.Edificio === x.Edificio).indexOf(x), a = { t: 'scambia', i };
  if (!t || t.noz < n) return prendiTopic(db, p, x.Topic, n);
  return entra(db, p, x.Edificio) || nelGuizzo(p, t) || (/^Scambio/.test(p.fasciaE) && p.fase === 'azione' ? s(a, apri(['edificio'], `Tocca ${x.Edificio}. L'E20 è caduto su Scambio.`), tocca(a, `Tocca «Scambia» accanto a ${x.Premio.replace(/^Raccolta · | \(.*| A\d\d$/g, '')}.`)) : attendi(p, 'Tocca «Fine turno». Gli scambi si aprono quando l\'E20 cade su Scambio.'));
}
// Fra le Conoscenze che danno la stessa cosa, prima quella di un Topic che si ha già, poi la meno costosa.
// La Conoscenza cercata adesso su un Topic: la prima che manca lungo la catena.
const manchevole = (db, p, codice) => { const ha = [...p.guizzo, ...p.repertorio].flatMap(t => t?.con || []); return punta?.find(k => k.Codice === codice && !ha.includes(k.Conoscenza)); };
let punta = null;
const rami = (db, p, va) => db.Rametti.filter(va).sort((a, b) => !!topic(p, b.Codice) - !!topic(p, a.Codice) || !!a.Dopo - !!b.Dopo || a.Nozioni - b.Nozioni)[0];
// La Conoscenza a cui porta un compito, con quelle che vengono prima. Serve per non riempire la carta con altro.
function mira(db, p, se) {
  if (se.startsWith('fatto ')) { const c = M.compitiAsp(db, p, se.slice(6)).find(y => !y.fatto); return c ? mira(db, p, c.se) : null; }
  const uno = se.split(/ o | e /)[0], m = uno.match(/^(ha|sa|conoscenze|trattata|risorsa|famiglia) (.+?)(?: \d)?$/); if (!m) return null;
  let r; const carta = c => db['Abilità'].find(a => a.Tipo === 'Raccolta' && a.Codice === c)?.Nome;
  if (m[1] === 'conoscenze') return db.Rametti.filter(k => k.Codice === m[2]);
  if (m[1] === 'trattata') r = db.Rametti.find(k => k.Codice === m[2] && k.Conoscenza.startsWith('Trattamento'));
  else { const n = m[1] === 'risorsa' ? carta(m[2]) : m[1] === 'famiglia' ? carta(dellaFamiglia(db, p, m[2])) : m[2]; r = rami(db, p, k => k.Conoscenza.includes(n)); }
  const v = []; while (r) { v.unshift(r); r = r.Dopo && db.Rametti.find(k => k.Codice === v[0].Codice && k.ID === r.Dopo); } return v.length ? v : null;
}
// Quale risorsa di una Famiglia raccogliere: una che si sa già prendere, altrimenti la più facile da imparare.
function dellaFamiglia(db, p, fam) {
  const v = db['Abilità'].filter(a => a.Tipo === 'Raccolta' && a.Famiglia === fam), costo = a => possiede(p, a.Nome) ? 0 : a._Base === 'SI' ? 1 : 2 + +(rami(db, p, k => k.Conoscenza.includes(a.Nome))?.Nozioni || 9);
  return v.sort((a, b) => costo(a) - costo(b))[0].Codice;
}
function impara(db, p, nome) {
  const r = db.trova('Abilità', nome), x = db.Scambi.find(k => r?.Tipo === 'Raccolta' && /^Raccolta/.test(k.Premio) && M.codiceDi(db, k.Premio.match(/^Raccolta · (.+?) \(/)[1], 'Risorsa') === r.Codice), v = k => k.nome === nome, m = insegna(db, v);
  if (r?.Tipo === 'Istinto') return prendiTopic(db, p, r.Codice);
  if (p.insegna && db.avventura.insegna[p.insegna.nome]?.some(v)) return lezione(db, p, p.insegna.nome, v);
  if (x && (p.luoghi.includes(db.trova('Edifici', x.Edificio).Ambiente.match(/#\d\d/)[0]) || !topic(p, x.Topic))) return scambio(db, p, x);
  const ramo = rami(db, p, k => k.Conoscenza.includes(nome)); if (ramo && (!m || topic(p, ramo.Codice))) return parla(db, p, ramo.Codice);
  return m ? lezione(db, p, m, v) : attendi(p);
}
function raccogli(db, p, cod) {
  const r = M.datiRisorsa(db, cod); if (!possiede(p, r.Nome)) return impara(db, p, r.Nome);
  if (p.risorse.some(x => x.codice === cod && x.tratt)) { const a = { t: 'lascia', codice: cod }; return s(a, apri(['risorsa', cod], 'Tocca la risorsa già trattata.'), tocca(a, 'Lasciala, così puoi raccoglierne altra.')); }
  const a = { t: 'gioca', nome: r.Nome }, solo = r.Nota.match(/solo con (Linfa [a-z ]+)/)?.[1], da = r.Nota.match(/^Da un (\S+?) a distanza 1/)?.[1];
  if (solo && p.ciclo !== solo) return passaTempo(db, p, solo);
  if (da) { const e = p.entita.find(x => x.nome === da); return e ? avvicina(db, p, e, 1) || conCarta(db, p, r.Nome, () => s(a, carta(r.Nome), tocca(a, 'Tocca «Raccogli».'))) : cerca(db, p, da); }
  return vai(db, p, x => r.Nota.includes(db.amb(x).Nome)) || conCarta(db, p, r.Nome, () => s(a, carta(r.Nome), tocca(a, 'Tocca «Raccogli».')));
}
function ricetta(db, p, cod) { const x = db.Scambi.find(k => k.Premio.endsWith(' ' + cod)); return x ? scambio(db, p, x) : attendi(p); }
function oggetto(db, p, nome) {
  const o = db.trova('Oggetti', nome), t = [...p.guizzo, ...p.repertorio].find(x => x?.ricetta && x.nome === nome); if (!t) return ricetta(db, p, M.codiceDi(db, nome));
  const fatti = p.lavoro?.oggetto === nome ? p.lavoro.ing : t.ricetta, manca = fatti.find(i => !i.fatto && !p.risorse.some(r => r.fam === i.fam && r.n > 0));
  if (manca) return raccogli(db, p, dellaFamiglia(db, p, manca.fam));
  const ab = db['Abilità'].find(a => a.Tipo === 'Banco' && a.Nota.includes(o.Banco)).Nome, banco = db.Banchi.find(b => b.Tipo === o.Banco && db.Edifici.some(e => b.Dove.includes(e.Nome))), a = { t: 'lavora', topic: t.id };
  if (!possiede(p, ab)) return impara(db, p, ab);
  return (banco ? entra(db, p, db.Edifici.find(e => banco.Dove.includes(e.Nome)).Nome) : alBanco(db, p, o.Banco)) || conCarta(db, p, ab, () => s(a, carta(ab), tocca(a, `Tocca «Lavora ${nome}». Usi una o due risorse per volta.`)));
}
const alBanco = (db, p, tipo) => M.banchiQui(db, p).some(b => b.Tipo === tipo) ? null : vai(db, p, x => M.banchiQui(db, { amb: x, zona: 's', edificio: null }).some(b => b.Tipo === tipo), 's') || (p.zona === 's' && !p.edificio ? entra(db, p, 'Bottega') : spostati(db, p, 's'));
function tratta(db, p, cod) {
  const r = p.risorse.find(x => x.codice === cod); if (!r) return raccogli(db, p, cod);
  const t = M.trattamento(db, p, r), a = { t: 'tratta', codice: cod }; if (!t) return parla(db, p, cod);
  return alBanco(db, p, t.banco) || s(a, apri(['risorsa', cod], `Tocca ${r.nome}, tra le risorse.`), tocca(a, 'Tocca «Tratta».'));
}
// Donare: prima si porta il valore che serve, poi si aspetta la fascia Donazione.
function dona(db, p, ed, fam, val) {
  const r = p.risorse.find(x => x.fam === fam && x.n * M.valore(p, x) + (/^Donazione/.test(p.fasciaE) ? p.doni?.[fam] || 0 : 0) >= val), a = r && { t: 'dona', codice: r.codice }; if (!r) return raccogli(db, p, p.risorse.find(x => x.fam === fam)?.codice || dellaFamiglia(db, p, fam));
  return entra(db, p, ed) || (/^Donazione/.test(p.fasciaE) && p.fase === 'azione' ? s(a, apri(['edificio'], `Tocca ${ed}. L'E20 è caduto su Donazione.`), tocca(a, `Tocca «Dona 1» accanto a ${r.nome}.`)) : attendi(p, "Tocca «Fine turno». Si dona quando l'E20 cade su Donazione."));
}
function parlaCon(db, p, nome) {
  const e = p.entita.find(x => x.nome === nome && !x.ostile), l = db.trova('Entità', nome).Linguaggio; if (!e) return cerca(db, p, nome);
  const t = [...p.guizzo, ...p.repertorio].find(x => x?.t === 'topic'); if (!t) return prendiTopic(db, p, M.codiceDi(db, nome, 'Entità'), 0);
  return avvicina(db, p, e, 2) || (p.guizzo.some(x => x?.t === 'topic') ? null : nelGuizzo(p, t)) || conCarta(db, p, l, () => s({ t: 'conversa', ent: e.id }, tocca({ t: 'conversa', ent: e.id }, `Tocca il fumetto sotto ${nome}.`)));
}
// Una Mossa del Guizzo che si può usare adesso, con il suo Stile se serve.
function pronta(db, p, va) {
  const usa = n => { const m = db.trova('Mosse', n), st = db['Abilità'].find(a => a.Tipo === 'Stile' && a.Nome.includes(m.Stile))?.Nome; return va(m) && (m.Stile === 'Istintiva' || possiede(p, st)) && { m, st }; };
  const i = p.guizzo.map((c, i) => c?.t === 'mossa' && usa(c.nome) ? i : -1).filter(i => i >= 0).sort((a, b) => db.trova('Mosse', p.guizzo[a].nome).Facce.length - db.trova('Mosse', p.guizzo[b].nome).Facce.length)[0];
  if (i === undefined) { const c = p.arsenale.find(c => usa(c.nome)); return { no: c ? nelGuizzo(p, c) : attendi(p) }; }
  const { st } = usa(p.guizzo[i].nome); if (st && p.slot !== st) return { no: conCarta(db, p, st, () => s({ t: 'gioca', nome: st }, carta(st), tocca({ t: 'gioca', nome: st }, `Tocca «Usa». Lo Stile non spende la tua azione.`))) };
  return { i };
}
// Prima si scelgono gli Extra, poi si tocca la Mossa.
const conExtra = (a, i, testo) => [...(a.extra ? [{ extra: a.extra, testo: `Aggiungi ${a.extra} Extra.` }] : []), { mossa: i, conExtra: a.extra, testo }];
function batti(db, p, nome) {
  const e = p.entita.find(x => x.nome === nome && !x.esausta); if (!e) return cerca(db, p, nome);
  if (p.azioni) return attendi(p);
  if (e.riga && /si difende/i.test(M.cella(db, e).azione) && e.ostile) return attendi(p, `Tocca «Fine turno». ${nome} si difende e ferma ogni danno finché non agisce di nuovo.`);
  const tutti = M.secondaFila(p) + p.extra, serve = e.fugge ? 5 : 4;
  if (!e.ostile && p.fatica > 1 && tutti < 6) return dormi(db, p); // prima di uno scontro conviene riposare
  if (tutti < 1 || (tutti < serve && p.fatica < 4 && !quasiPieno(p))) return attendi(p, 'Tocca «Fine turno». Per attaccare bene servono più Energeni nella seconda fila.');
  const no = avvicina(db, p, e, 1); if (no) return no;
  const v = pronta(db, p, m => m.Difensiva !== 'SI'); if (v.no) return v.no;
  const a = { t: 'attacca', ent: e.id, i: v.i, extra: Math.max(0, Math.min(p.extra, 9 - M.secondaFila(p) - p.bonus)), cinque: -1, calda: M.scaldato(p) };
  return s(a, apri(['attacco', e.id], `Tocca le spade sotto ${nome}.`), ...conExtra(a, v.i, `Tocca «Usa ${p.guizzo[v.i].nome}».`));
}
function difenditi(db, p) {
  if (p.azioni || M.secondaFila(p) + p.extra < 1) return attendi(p);
  const v = pronta(db, p, m => m.Difensiva === 'SI'); if (v.no) return v.no; const a = { t: 'attacca', i: v.i, extra: p.extra };
  return s(a, apri(['mossa', v.i], `Tocca ${p.guizzo[v.i].nome}, nel Guizzo.`), ...conExtra(a, v.i, 'Tocca «Difenditi». I dadi restano sulla carta fino al tuo prossimo turno.'));
}
function scaccia(db, p, nome) {
  const e = p.entita.find(x => x.nome === nome && !x.fugge); if (!e) return cerca(db, p, nome);
  const no = avvicina(db, p, e, 1); if (no) return no;
  const i = p.guizzo.findIndex(c => c?.t === 'mossa'); if (i < 0) return p.arsenale[0] ? nelGuizzo(p, p.arsenale[0]) : attendi(p);
  if (M.secondaFila(p) + p.bonus < 1) return attendi(p, 'Tocca «Fine turno». Per attaccare servono Energeni nella seconda fila.');
  return s({ t: 'attacca', ent: e.id, i, extra: 0, cinque: -1 }, apri(['attacco', e.id], `Tocca le spade sotto ${nome}.`), { mossa: i, testo: `Tocca «Usa ${p.guizzo[i].nome}».` });
}
function dormi(db, p, testo, lungo = true) {
  const nome = db.Ambienti.find(a => testo?.includes(a.Nome)), no = !M.esausto(p) && vai(db, p, x => nome ? x === nome.Numero : db.amb(x).Tipo === 'Ospitale', 's'); if (no) return no;
  const v = M.esausto(p) ? [] : vicine(p), a = v.length > 1 ? { t: 'presenza', ent: 'tutte' } : { t: 'presenza', ent: v[0]?.id, verso: 1 };
  if (v.length) return conCarta(db, p, 'Presenza', () => s(a, apri(['ent', v[0].id], `Con un'Entità vicina non puoi riposare. Tocca ${v[0].nome}.`), tocca(a, v.length > 1 ? 'Tocca «Allontanati da tutte».' : 'Tocca «Allontanati».')));
  return lungo ? s({ t: 'riposa', lungo: true }, apri(['riposo'], 'Tocca il riposo.'), tocca({ t: 'riposa', lungo: true }, 'Tocca «Dormi».')) : s({ t: 'riposa', opz: ['fatica'] }, apri(['riposo'], 'Tocca il riposo.'), tocca({ t: 'riposa', opz: ['fatica'] }, 'Tocca «Fai la Siesta». Fa passare una fase.'));
}

/* ---------- dal compito alla mossa ---------- */

// Porta verso una condizione dell'avventura che ora è falsa.
function verso(db, p, se, testo) {
  if (se.includes(' o ')) return verso(db, p, se.split(' o ')[0], testo);
  if (se.includes(' e ')) {
    const v = se.split(' e '), amb = v.find(x => x.startsWith('amb '))?.slice(4), z = v.find(x => x.startsWith('zona '))?.slice(5), no = (amb || z) && vai(db, p, amb || p.amb, z), resto = v.find(x => !M.vero(db, p, x));
    if (!no && resto?.startsWith('non amb')) return cerca(db, p, v.find(x => x.startsWith('entita ')).slice(7).replace(/ \d$/, '')); // è qui, ma il compito lo vuole altrove
    return no || (resto ? verso(db, p, resto, testo) : null);
  }
  const [k, ...x] = se.split(' '), resto = x.join(' '), n = /^\d$/.test(x.at(-1)) ? +x.at(-1) : 0, nome = n ? x.slice(0, -1).join(' ') : resto;
  switch (k) {
    case 'amb': case 'stato': return vai(db, p, resto);
    case 'zona': return vai(db, p, p.amb, resto);
    case 'edificio': return entra(db, p, resto);
    case 'topic': return prendiTopic(db, p, nome, n);
    case 'conosce': return parla(db, p, resto);
    case 'ha': return impara(db, p, resto);
    case 'ricetta': return ricetta(db, p, resto);
    case 'risorsa': return raccogli(db, p, nome);
    case 'oggetto': return oggetto(db, p, nome);
    case 'entita': { const e = p.entita.find(y => y.nome === nome); return e ? avvicina(db, p, e, n || 3) : cerca(db, p, nome); }
    case 'mossa': { if (!resto) return p.arsenale[0] ? nelGuizzo(p, p.arsenale[0]) : attendi(p); const v = y => y.nome === resto, m = insegna(db, v); return m ? lezione(db, p, m, v) : attendi(p); }
    case 'esausta': return batti(db, p, resto);
    case 'difesa': return difenditi(db, p);
    case 'sa': case 'conoscenze': return parla(db, p, k === 'sa' ? rami(db, p, y => y.Conoscenza.includes(resto)).Codice : nome);
    case 'incassato': return parlaCon(db, p, resto);
    case 'trattata': return tratta(db, p, resto);
    case 'famiglia': return raccogli(db, p, dellaFamiglia(db, p, nome));
    case 'donato': return dona(db, p, x[0], x[1], n);
    case 'rep': { const d = [...p.guizzo, ...p.repertorio].flatMap(t => t?.con || []).join(' ').match(/(\S+) di valore (\d) (?:alla|all'|alle) ?(Bottega|Aringo|Amporio)/); return d ? dona(db, p, d[3], d[1], +d[2]) : attendi(p); }
    case 'ciclo': return passaTempo(db, p, resto);
    case 'gara': return attendi(p);
    case 'presentato': return dormi(db, p, 'Orti');
    case 'fuga': return scaccia(db, p, resto);
    case 'dormito': return dormi(db, p, testo);
    case 'fatto': { const c = M.compitiAsp(db, p, resto).find(y => !y.fatto); return c ? verso(db, p, c.se, c.testo) : null; }
    default: return null;
  }
}
// Una Condizione che blocca o che fa fallire le Prove passa davanti al compito.
function cura(db, p) {
  const eff = c => db.trova('Condizioni', c.nome).Effetto, tot = p.condizioni.reduce((a, c) => a + c.v, 0);
  const riposo = p.zona === 's' && !p.edificio && !vicine(p).length && !['Angusto', 'Malsano'].includes(db.amb(p.amb).Tipo);
  if (riposo && p.fatica > 3 && p.energeni < 4) return dormi(db, { ...p, sfinito: true });
  const c = p.condizioni.find(x => /Non puoi/.test(eff(x))) || (tot > 3 && [...p.condizioni].sort((a, b) => b.v - a.v)[0]); if (!c) return null;
  const cod = db.trova('Condizioni', c.nome).Istinto, i = istinto(db, cod), chiusa = p.condizioni.some(x => /Non puoi usare Interiore/.test(eff(x)));
  if (i && possiede(p, i)) return conCarta(db, p, i, () => s({ t: 'cura', cond: c.nome }, apri(['cond', c.nome], `${c.nome} ti ostacola. Toccala.`), apri(['carta', i], `Tocca «Usa ${i}».`), tocca({ t: 'cura', cond: c.nome }, `Tocca «Usa su ${c.nome}».`)));
  if (riposo) return dormi(db, { ...p, sfinito: true });
  if (i && possiede(p, 'Interiorizzare') && !chiusa) return interiorizza(db, p, cod, c.nome);
  return chiusa ? attendi(p) : null;
}
function libero(db, p, c) { return cura(db, p) || verso(db, p, c.se, c.testo) || attendi(p); }

// Il primo compito aperto di ciò che si segue: un'Aspirazione, oppure il passo.
export function compito(db, p, segue) {
  const primo = v => v.find(c => !c.fatto);
  return (p.aspir.includes(segue) && primo(M.compitiAsp(db, p, segue))) || primo(M.compiti(db, p)) || p.aspir.map(a => primo(M.compitiAsp(db, p, a))).find(Boolean) || null;
}
export function prossimo(db, p, segue) {
  const c = compito(db, p, segue); if (!c || (p.nuove.length && !p.prova && !p.scelta)) return null;
  const h = mossa(db, p, c); return h && { ...h, compito: c.testo };
}
function mossa(db, p, c) {
  punta = mira(db, p, c.se);
  const da = x => ({ ...p, prova: null, scelta: null, azioni: 0, fase: 'azione', ...x }); // la stessa situazione a turno libero, per sapere che cosa servirà dopo
  if (p.prova) {
    const v = p.prova, es = v.esito, d = Math.abs(v.ak - v.ka), t = v.per.t, r = db.trova('Abilità', v.carta), a = { t: 'accetta' };
    const z = t === 'percorrere' && (v.per.edificio ? 's' : libero(db, da({ amb: v.per.amb, zona: '', edificio: null }), c).zona || 's');
    const male = v.fallita || (t === 'percorrere' ? (z === 's' && es === 'KA') || (z === 'i' && es === 'AK') : t === 'conversa' ? es !== 'AKA' : t === 'impara' ? es === 'KA' : /^(Niente|Non lavori)/.test(r['Esito ' + es]));
    if (male && es !== 'AKA' && d < 4 && p.extra + p.energeni > d) return s({ t: 'colmare' }, tocca({ t: 'colmare' }, `Tocca «Colma». Con ${d} Energen${d > 1 ? 'i' : 'o'} ottieni l'esito migliore.`));
    return s(a, tocca(a, 'Leggi che cosa ottieni, poi tocca «Continua».'));
  }
  if (p.scelta) {
    const x = p.scelta; let a, testo;
    if (x.t === 'zona') { const z = libero(db, da({ amb: x.amb, zona: '', edificio: null }), c).zona || 's', k = x.zone.includes(z) ? z : x.zone.includes('s') ? 's' : 'v'; a = { t: 'scegli', zona: k }; testo = `Scegli la ${NOMI[k]}.`; }
    else if (x.t === 'stile') { const n = x.opz.findIndex(o => /1 dado|cubo nero/.test(o)); a = { t: 'scegli', n: Math.max(0, n) }; testo = 'Scegli uno dei due effetti.'; }
    else if (x.t === 'congeda') { a = { t: 'scegli', cosa: 'tutte' }; testo = 'Tocca «Tutte».'; }
    else if (x.t === 'posto') { const A = db.avventura, servono = JSON.stringify([...A.passi.flatMap(k => k.compiti), ...(A.tutti ? p.aspir.flatMap(n => A.aspirazioni[n] || []) : [])].map(y => y.se)), utile = (cod, fam) => servono.includes(cod) || servono.includes(` ${fam}`) || (fam === 'Legante' && servono.includes('"rep ')), via = p.risorse.find(r => !utile(r.codice, r.fam)); a = utile(x.codice, M.datiRisorsa(db, x.codice).Famiglia) && via ? { t: 'scegli', via: via.codice } : { t: 'scegli', cosa: 'basta' }; testo = a.via ? `Lascia ${via.nome}, che adesso non serve.` : 'Tieni quello che hai.'; }
    else if (x.t === 'distanza') { let n = x.ent === 'tutte' ? 3 : libero(db, da({ entita: p.entita.map(e => e.id === x.ent ? { ...e, dist: 3 } : e) }), c).fino || 3; if (!(x.tra || [n]).includes(n)) n = 1; a = { t: 'scegli', n }; testo = `Scegli la distanza ${n}.`; }
    else if (x.posa) { const v = p.guizzo.map((k, i) => [k, i]), i = (v.find(([k]) => k.t === 'topic' && !c.se.includes(k.codice)) || v.find(([k]) => k.t === 'mossa') || v[0])[1]; a = { t: 'scegli', cosa: 'guizzo', i }; testo = `Mettilo al posto di ${p.guizzo[i].nome}.`; }
    else {
      const i = istinto(db, x.codice), cosa = i ? (possiede(p, i) ? 'basta' : 'istinto') : !topic(p, x.codice) ? 'topic' : x.fatte.includes('nozione') || !M.nelGuizzo(p, x.codice) ? 'basta' : 'nozione';
      a = { t: 'scegli', cosa }; testo = { topic: 'Prendi il Topic.', istinto: `Prendi l'Istinto ${i}.`, nozione: 'Prendi 1 Nozione.', basta: 'Tocca «Basta così».' }[cosa];
    }
    return s(a, tocca(a, testo));
  }
  if (p.fase === 'riposa' && p.riposo) return s({ t: 'sveglia' }, apri(['attesa'], 'Hai riposato. Se non vuoi aspettare gli altri tocca «Svegliati».'), tocca({ t: 'sveglia' }, 'Tocca «Svegliati».'));
  if (!['inizio', 'azione'].includes(p.fase)) return null; // tocca agli altri
  if (M.esausto(p)) return dormi(db, p);
  if (p.incasso) for (const t of p.guizzo) if (t?.t === 'topic') { const i = M.rametto(db, p, t).findIndex(r => !r.presa && !r.manca.length && (!punta || punta.some(k => k.Conoscenza === r.testo))), a = { t: 'conoscenza', topic: t.id, i }; if (i >= 0) return s(a, apri(['topic', t.id], `Hai un Incasso. Tocca il Topic ${t.nome}.`), tocca(a, 'Tocca «Prendi» accanto alla Conoscenza.')); }
  if (p.noz) { const v = p.guizzo.filter(t => t?.t === 'topic'), t = v.find(k => c.se.includes(k.codice)) || v.find(k => punta?.[0].Codice === k.codice) || v[0], a = t && { t: 'nozione', i: p.guizzo.indexOf(t) }; if (t) return s(a, apri(['topic', t.id], `Hai ${p.noz} Nozioni da assegnare. Tocca il Topic ${t.nome}.`), tocca(a, 'Tocca «Mettine 1 qui».')); }
  const h = libero(db, p, c), gratis = ['piano', 'guizzo'].includes(h.a.t);
  if (gratis || h.a.t === 'riposa') return h;
  if (p.fase === 'inizio') return attendi(p);
  return p.azioni ? fine(p, 'Hai già agito. Tocca «Fine turno».') : h;
}
