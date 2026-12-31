// Avvio, rete e tocchi. Le regole stanno in motore.js, il disegno in tavolo.js.
import * as M from './motore.js';
import { T, $, esc, mem } from './comune.js';
import { disegna as tavolo, disegnaFoglio, prendi, scorri, guida, tavoloRete, DOVE } from './tavolo.js';
import { sfondo, ritratto } from './disegni.js';
import { scuoti, vola, colpito } from './scena.js';
import { caricaManuale, elenco } from './manuale.js';
import { apriMusica, partita, comandoMusica, volume } from './musica.js';

const leggi = async f => { const r = await fetch(f); if (!r.ok) throw Error('Non trovo ' + f); return r.text(); };
const righe = t => t.split('\n').map(x => x.trim()).filter(Boolean);
const ui = T.ui;
let schede;

/* ---------- rete: chi ospita tiene lo stato, gli altri mandano azioni ---------- */

const PREFISSO = 'aka-nespula-';
T.rete = { ruolo: 'solo', codice: '', peer: null, conn: [], host: null, chiavi: {}, stato: '' };
const opz = () => mem.get('aka-rete') || {}; // server PeerJS proprio, per esempio {"host":"…","port":443,"secure":true}
const nuovoCodice = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 24]).join('');
const segreto = () => { let k = mem.get('aka-chiave'); if (!k) mem.set('aka-chiave', k = [...crypto.getRandomValues(new Uint8Array(12))].join('')); return k; };

function salva() { if (T.rete.ruolo !== 'ospite') mem.set('aka-partita', { S: T.S, io: T.io, codice: T.rete.codice, chiavi: T.rete.chiavi }); }
function diffondi() { for (const c of T.rete.conn) if (c.coda && c.open) accomoda(c); salva(); for (const c of T.rete.conn) if (c.open && c.pid) c.send({ t: 'stato', S: T.S, io: c.pid }); disegna(); }

// Un telefono che si spegne non chiude il collegamento: chi ospita manda un segno di vita e, se manca per 12 secondi, l'ospite si ricollega.
setInterval(() => { if (T.rete.ruolo === 'host') for (const c of T.rete.conn) if (c.open) c.send({ t: 'vivo' }); }, 4000);

function ospita(tentativi = 0) {
  T.rete.ruolo = 'host'; T.rete.codice ||= nuovoCodice(); T.rete.stato = 'attesa'; salva(); disegna();
  if (!window.Peer) { T.rete.stato = 'errore'; return avvisa('La rete non è disponibile in questa pagina.'); }
  const peer = T.rete.peer = new Peer(PREFISSO + T.rete.codice, opz());
  peer.on('open', () => { T.rete.stato = 'aperta'; disegna(); });
  peer.on('disconnected', () => setTimeout(() => !peer.destroyed && peer.disconnected && peer.reconnect(), 2000));
  peer.on('error', e => {
    // dopo un ricaricamento il server tiene il vecchio codice occupato per qualche secondo
    if (e.type === 'unavailable-id' && tentativi < 8) { peer.destroy(); return setTimeout(() => ospita(tentativi + 1), 4000); }
    if (T.rete.stato !== 'aperta') { T.rete.stato = 'errore'; avvisa('Non riesco ad aprire il tavolo in rete. Puoi giocare da solo.'); disegna(); }
  });
  peer.on('connection', c => {
    T.rete.conn.push(c);
    c.on('close', () => { T.rete.conn = T.rete.conn.filter(x => x !== c); if (T.S?.attesa && c.pid && !T.rete.conn.some(x => x.pid === c.pid)) { M.alza(T.S, c.pid); for (const k in T.rete.chiavi) if (T.rete.chiavi[k] === c.pid) delete T.rete.chiavi[k]; diffondi(); } });
    c.on('data', m => {
      if (m?.t === 'entra' && typeof m.chiave === 'string') {
        c.coda = { chiave: m.chiave, nome: m.nome }; diffondi();
      } else if (m?.t === 'a' && c.pid) { const err = prova(() => M.agisci(T.S, T.db, c.pid, m.a)); if (err) c.send({ t: 'no', m: err }); diffondi(); }
    });
  });
}
// Fa sedere chi è collegato. Se il tavolo è nei passi obbligati resta in coda e riprova dopo ogni azione.
function accomoda(c) {
  const { chiave, nome } = c.coda, noto = Object.hasOwn(T.rete.chiavi, chiave), pid = noto ? T.rete.chiavi[chiave] : 'g' + (Math.max(0, ...T.S.ordine.map(x => +x.slice(1))) + 1);
  if (!noto && !M.aperta(T.S, T.db)) { if (!c.avvisato) c.send({ t: 'coda', nome: T.S.giocatori[T.S.ordine[0]].nome, passi: T.db.avventura.ingresso }); c.avvisato = true; return; }
  c.coda = null; const err = M.siede(T.S, T.db, pid, nome); if (err) return c.send({ t: 'pieno', m: err });
  T.rete.chiavi[chiave] = pid; c.pid = pid;
}
const prova = f => { try { return f(); } catch (e) { console.error(e); return 'Qualcosa non ha funzionato. Correggi a mano e continua.'; } };

const PERSA = 'Tavolo non raggiungibile, riprovo. Chi ospita deve tenere la pagina aperta. Se non basta, provate con lo stesso Wi-Fi.';
function entra(codice, nome) {
  if (!window.Peer) return avvisa('La rete non è disponibile in questa pagina.');
  T.rete = { ...T.rete, ruolo: 'ospite', codice, stato: 'attesa' }; mem.set('aka-ospite', { codice, nome }); if (!T.S) avvisa('Cerco il tavolo…');
  const peer = T.rete.peer = new Peer(opz()); let fermo = false;
  const riprova = () => { if (fermo) return; fermo = true; peer.destroy(); T.rete.stato = 'persa'; if (T.rete.ruolo === 'ospite') { T.S && !T.S.attesa ? disegna() : avvisa(PERSA); setTimeout(() => T.rete.ruolo === 'ospite' && entra(codice, nome), 4000); } };
  const attesa = setTimeout(riprova, 15000); // certe reti bloccano il collegamento diretto senza dare errore
  peer.on('error', riprova);
  peer.on('open', () => {
    const c = T.rete.host = peer.connect(PREFISSO + codice, { reliable: true });
    c.on('open', () => { clearTimeout(attesa); c.send({ t: 'entra', chiave: segreto(), nome }); });
    let ultimo = Date.now(); const polso = setInterval(() => { if (fermo) clearInterval(polso); else if (c.open && Date.now() - ultimo > 12000) riprova(); }, 3000);
    c.on('close', riprova);
    c.on('data', async m => {
      ultimo = Date.now();
      if (m.t === 'stato') { if (!T.db || T.db.avventura.file !== m.S.avventura) { await apri(m.S.avventura); if (T.S) capitolo(); } if (T.rete.stato !== 'aperta') avvisa(''); T.rete.stato = 'aperta'; if (!T.S) pronto(); T.S = m.S; T.io = m.io; disegna(); }
      else if (m.t === 'coda') { avvisa(''); sala(`<h2>Quasi pronti</h2><p>${esc(m.nome)} ha già cominciato e sta facendo i primi ${esc(m.passi)} passi. Appena li finisce entri da solo. Tieni aperta questa pagina.</p>`); }
      else if (m.t === 'no') avvisa(m.m);
      else if (m.t === 'pieno') { fermo = true; T.rete.ruolo = 'solo'; peer.destroy(); if (!T.S) ingresso(); avvisa(m.m); }
    });
  });
}
function manda(a) {
  if (T.rete.ruolo === 'ospite') { if (T.rete.host?.open) T.rete.host.send({ t: 'a', a }); else avvisa('Non sei collegato al tavolo.'); return; }
  const err = prova(() => M.agisci(T.S, T.db, T.io, a)); if (err) { avvisa(err); setTimeout(() => scuoti('.mini.serve, .zona.qui'), 60); } diffondi(); return err;
}

/* ---------- avvio ---------- */

// Un capitolo nuovo riparte con le schermate pulite, senza ripetere le animazioni già viste.
const capitolo = () => { const k = ui.eventi; pronto(); ui.eventi = k; };
async function apri(file) {
  schede ||= (await Promise.all(righe(await leggi('dati/indice.txt')).map(f => leggi('dati/' + f)))).reduce((s, t) => M.leggiTabelle(t, s), {});
  const a = M.leggiAvventura(await leggi('avventure/' + file)); a.file = file; T.db = M.preparaDb(schede, a);
  const e = M.controllaDb(T.db); if (e.length) throw Error(e.join('\n'));
}
let timer; function avvisa(t) { $('#avviso').textContent = t || ''; clearTimeout(timer); if (t) timer = setTimeout(() => { $('#avviso').textContent = ''; }, 9000); }
async function comincia(nome) {
  await apri($('#avv').value);
  T.S = M.nuovaPartita(T.db.avventura.file); T.io = 'g1'; M.siede(T.S, T.db, T.io, nome); T.rete.chiavi = {}; T.rete.codice = ''; pronto();
  sveglio(); window.Peer ? ospita() : diffondi();
}
async function riprendi() {
  const p = mem.get('aka-partita'); if (!p) return; await apri(p.S.avventura);
  if (p.S.v !== 2) { mem.set('aka-partita', null); throw Error('La partita salvata è di una versione vecchia del gioco. Comincia una partita nuova.'); }
  pronto(); T.S = p.S; T.io = p.io; ui.eventi = Math.max(0, ...Object.values(p.S.giocatori).flatMap(g => g.eventi.map(e => e.k))); T.rete.codice = p.codice; T.rete.chiavi = p.chiavi || {}; sveglio(); p.codice && window.Peer ? ospita() : diffondi();
}
const pronto = () => { ui.viste = new Set(); Object.assign(ui, { foglio: null, vista: null, colpi: 0, eventi: 0, prova: 0, prima: null, zitto: false, cambio: false, extra: 0 }); partita(); };
// Se il telefono di chi ospita si spegne, il tavolo si ferma.
const sveglio = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (T.S && document.visibilityState === 'visible') sveglio(); });

/* ---------- sala d'attesa ---------- */

let salaUguale; const sala = dentro => { if (salaUguale === dentro && $('.casa0 .seduti')) return; salaUguale = dentro; $('#foglio').innerHTML = ''; $('#app').innerHTML = `<main class="casa0">${sfondo('Radice Profonda', 'ingresso')}<form>${dentro}<button type="button" class="bt piano" data-esci>Esci</button></form></main>`; };
function disegna() {
  if (!T.S?.attesa) return tavolo();
  const { S, rete } = T, soli = S.ordine.length < 2, mio = rete.ruolo !== 'ospite';
  sala(`<h2>Chi gioca?</h2><div class="seduti">${S.ordine.map(id => { const g = S.giocatori[id]; return `<span><i class="volto" style="--c:${g.colore}">${ritratto(g.nome + id)}</i>${esc(g.nome)}</span>`; }).join('')}</div>${mio ? tavoloRete() : ''}
  ${mio ? `<button type="button" class="bt ${soli ? '' : 'oro'}" data-via>${soli ? 'Comincia da solo' : `Cominciate in ${S.ordine.length}`}</button>${soli ? `<p class="sub">Se cominci adesso, gli altri possono unirsi dopo i primi ${T.db.avventura.ingresso} passi.</p>` : ''}` : `<p>Sei al tavolo. ${esc(S.giocatori[S.ordine[0]].nome)} fa cominciare la partita quando ci siete tutti.</p>`}`);
}

/* ---------- ingresso e tocchi ---------- */

function ingresso() {
  T.S = null; for (const x of ['#velo', '#banner', '#anello']) $(x).hidden = true; $('#scena').innerHTML = ''; const p = mem.get('aka-partita'), o = mem.get('aka-ospite'), cod = location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5) || '';
  $('#foglio').innerHTML = '';
  $('#app').innerHTML = `<main class="casa0">${sfondo('Radice Profonda', 'ingresso')}<form><h1>A.K.A.</h1><p>Un'avventura nella Nespula, da soli o fino a 4 giocatori.</p>
  <label for="nome">Il tuo nome</label><input id="nome" maxlength="20" autocomplete="nickname" value="${esc(o?.nome || '')}">
  <label for="avv">Avventura</label><select id="avv">${T.avventure.map(a => `<option value="${esc(a.file)}">${esc(a.titolo)} · ${esc(a.testo)}</option>`).join('')}</select>
  ${!window.Peer ? '' : `<label for="cod">Hai un codice?</label><div class="due"><input id="cod" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(cod)}"><button type="button" class="bt ${cod ? 'oro' : ''}" data-entra>Entra al tavolo</button></div>`}
  ${p?.S ? '<button type="button" class="bt oro" data-riprendi>Riprendi la tua partita</button>' : ''}<button type="button" class="bt ${p?.S || cod ? '' : 'oro'}" data-nuova>Nuova partita</button><a class="bt piano" href="../index.html">Torna alla Companion</a></form></main>`;
}
const chiudi = () => { ui.foglio = null; disegnaFoglio(); };
// Azioni che lasciano aperto il foglio da cui partono.
const RESTA = ['ritocca', 'passo', 'nozione', 'piano', 'riscuoti', 'scegli', 'guida', 'lascia', 'dona', 'ricarica'];
document.addEventListener('submit', e => e.preventDefault());
document.addEventListener('keydown', e => { if (e.key === 'Escape' && T.S) chiudi(); });
document.addEventListener('input', e => {
  if (e.target.id === 'cerca') $('#esiti-man').innerHTML = elenco(e.target.value);
  else if ('volume' in e.target.dataset) volume(+e.target.value);
});
document.addEventListener('change', async e => { if ('brani' in e.target.dataset) { try { await comandoMusica('aggiungi', e.target.files); } catch { avvisa('Il browser non ha spazio per questi brani.'); } disegnaFoglio(); } });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) { if (e.target.id === 'foglio' && T.S) chiudi(); return; }
  const d = b.dataset, g = ui.guida, nome = () => $('#nome').value.trim() || 'Viticcio';
  try {
    if ('capito' in d || (g && !g.solo && g.el.contains(b) && !e.target.closest('.libro'))) {
      ui.viste.add(g.k); ui.guida = null; for (const x of ['#velo', '#banner', '#anello']) $(x).hidden = true;
      if ('capito' in d) return void manda({ t: 'guida', k: g.k });
      setTimeout(() => T.S && manda({ t: 'guida', k: g.k }));
    }
    if ('zitto' in d) { ui.zitto = true; if (!mem.get('aka-zitto')) { mem.set('aka-zitto', true); avvisa('Va bene. Per riattivare la domanda tocca la bilancia.'); } }
    if (d.a) { const a = JSON.parse(d.a); if (!RESTA.includes(a.t)) ui.foglio = null; manda(a); }
    else if (d.f) { const f = JSON.parse(d.f); ui.foglio = f; ui.presa = null; if (f[0] === 'riposo') ui.siesta = ['fatica']; if (['attacco', 'mossa'].includes(f[0])) ui.extra = 0; disegnaFoglio(); }
    else if ('visto' in d) { const x = T.S.giocatori[T.io].nuove[0], frase = $('#frase')?.value; vola(b.closest('.fg').querySelector('.cartona'), DOVE[x.t][1]); if (d.poi) ui.foglio = JSON.parse(d.poi); manda({ t: 'visto', titolo: frase }); }
    else if ('cambio' in d) { ui.senzaCambio = !ui.senzaCambio; mem.set('aka-cambio', !ui.senzaCambio); if (ui.foglio?.[0] === 'cambio') { ui.foglio = null; avvisa('Non te lo chiedo più. Per cambiare le carte o riaccendere la domanda tocca Onirux, il mazzo verde accanto alle carte in mano.'); } disegna(); }
    else if ('chiedi' in d) { ui.zitto = false; disegna(); }
    else if ('segui' in d) { ui.segue = d.segui; mem.set('aka-segue', d.segui); if (d.segui) chiudi(); else { avvisa('Guida passo passo spenta. La riaccendi toccando il compito, in alto.'); ui.foglio ? disegnaFoglio() : guida(); } }
    else if ('rete' in d) avvisa(PERSA);
    else if (d.presa) { const a = prendi(d.presa); a ? manda(a) : disegnaFoglio(); }
    else if (d.scorri) scorri(+d.scorri);
    else if (d.titola) { const titolo = $('#frase').value; ui.foglio = ['topic', d.titola]; manda({ t: 'titola', id: d.titola, titolo }); }
    else if (d.libro) { ui.foglio = ['libro', d.libro]; $('#foglio').dataset.k = ''; disegnaFoglio(); }
    else if (d.vista) { ui.vista = d.vista === T.io ? null : d.vista; ui.foglio = null; ui.eventi = Infinity; await disegna(); ui.eventi = Math.max(0, ...Object.values(T.S.giocatori).flatMap(x => x.eventi.map(k => k.k))); }
    else if ('chiudi' in d) chiudi();
    else if ('colpi' in d) { const c = T.S.giocatori[T.io].colpi; ui.colpi = c.n; await disegna(); if (!c.difesa) colpito(c.nome, c.danni); }
    else if (d.extra) { ui.extra = +d.extra; disegnaFoglio(); }
    else if (d.siesta) { ui.siesta = ui.siesta.includes(d.siesta) ? ui.siesta.filter(x => x !== d.siesta) : [...ui.siesta, d.siesta].slice(-2); disegnaFoglio(); }
    else if (d.musica) { await comandoMusica(d.musica); disegnaFoglio(); }
    else if ('guida' in d) { ui.senzaGuida = !ui.senzaGuida; mem.set('aka-guida', !ui.senzaGuida); if (ui.senzaGuida) avvisa('Guida spenta. La riaccendi dal menu.'); ui.foglio ? disegnaFoglio() : guida(); }
    else if ('invita' in d || 'copia' in d) {
      const url = location.href.split('#')[0] + '#' + T.rete.codice, copia = () => navigator.clipboard.writeText(url).then(() => avvisa('Link copiato. Incollalo nella chat.'), () => avvisa(url));
      if ('invita' in d && navigator.share) await navigator.share({ title: 'A.K.A.', text: 'Siediti al tavolo, codice ' + T.rete.codice, url }).catch(e => e.name === 'AbortError' || copia()); else await copia();
    }
    else if ('via' in d) { T.S.attesa = false; diffondi(); }
    else if ('ospita' in d) { T.rete.peer?.destroy(); ospita(); }
    else if (d.avanti) { await apri(d.avanti); M.capitolo(T.S, T.db); capitolo(); diffondi(); }
    else if ('forza' in d) { M.forzaGiro(T.S, T.db); ui.foglio = null; diffondi(); }
    else if ('esci' in d) { T.rete.peer?.destroy(); T.rete = { ruolo: 'solo', codice: '', peer: null, conn: [], host: null, chiavi: {}, stato: '' }; ui.foglio = ui.vista = null; ingresso(); }
    else if ('entra' in d) { const c = $('#cod').value.trim().toUpperCase(); if (c.length === 5) entra(c, nome()); else avvisa('Il codice ha 5 lettere.'); }
    else if ('riprendi' in d) await riprendi();
    else if ('nuova' in d) { if (!mem.get('aka-partita')?.S || b.dataset.ok) await comincia(nome()); else { b.dataset.ok = 1; b.textContent = 'Tocca ancora: cancella la partita salvata'; } }
  } catch (err) { console.error(err); avvisa(err.message); }
});

ui.senzaGuida = mem.get('aka-guida') === false; ui.senzaCambio = mem.get('aka-cambio') === false; ui.segue = mem.get('aka-segue') || '';
try { T.avventure = righe(await leggi('avventure/indice.txt')).map(r => { const [file, titolo, testo] = r.split(' | '); return { file, titolo, testo }; }); caricaManuale(await leggi('manuale.md')); await apriMusica(); ingresso(); }
catch (e) { $('#app').innerHTML = `<main class="casa0"><form><h1>A.K.A.</h1><p>Il gioco non parte: ${esc(e.message)}</p></form></main>`; }
