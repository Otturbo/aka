// Sfondi e ritratti disegnati dal codice, finché mancano le illustrazioni vere.
const TINTE = { 'Radice Profonda': ['#2a1712', '#5a3020', '#8a4f2c', '#f0a63a'], 'Galleria Viva': ['#3d3a22', '#75703c', '#a9a35d', '#e8d98a'], Coltura: ['#23331b', '#46622b', '#7c9440', '#f2c94c'], Humus: ['#171310', '#352a20', '#55452f', '#a9b36a'], Colletto: ['#2f4a4c', '#6b8f88', '#a9c4b1', '#ffffff'], Micelio: ['#25232c', '#4b4655', '#8d8797', '#eceaf2'], edificio: ['#33200f', '#6d4318', '#a8701f', '#ffd98a'] };
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const caso = seme => () => (seme = (seme * 16807) % 2147483647) / 2147483647;
export function sfondo(tinta, seme) {
  const [a, b, c, luce] = TINTE[tinta] || TINTE['Radice Profonda'], r = caso(hash(seme) % 99999 + 1); let s = '';
  for (let i = 0; i < 9; i++) { const x = i * 50 - 20 + r() * 20, w = 14 + r() * 26; s += `<path d="M${x} -10 C${x + 40 - r() * 80} 110 ${x + 60 - r() * 120} 230 ${x + 30 - r() * 60} 420" stroke="${i % 2 ? b : c}" stroke-width="${w}" fill="none" opacity=".55"/><path d="M${x + 6} -10 C${x + 46 - r() * 80} 110 ${x + 60 - r() * 120} 230 ${x + 30 - r() * 60} 420" stroke="${a}" stroke-width="2" fill="none" opacity=".6"/>`; }
  for (let i = 0; i < 8; i++) { const x = r() * 400, y = r() * 170, k = 4 + r() * 8; s += `<path d="M${x} ${y - 26}V${y}" stroke="${luce}" opacity=".5"/><ellipse cx="${x}" cy="${y + k}" rx="${k * .75}" ry="${k * 1.25}" fill="${luce}" opacity=".85"/><circle cx="${x}" cy="${y + k}" r="${k * 4}" fill="${luce}" opacity=".1"/>`; }
  return `<svg class="sfondo" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="${a}"/>${s}<path d="M-10 330C80 280 150 320 210 300S340 290 410 320V410H-10Z" fill="${a}"/><path d="M-10 356C90 320 180 350 250 335S360 330 410 350V410H-10Z" fill="${b}" opacity=".75"/></svg>`;
}
// Sagome semplici secondo Art_carte: chioma tonda, tronco, nucleo giallo, nessun volto. Solo Quercis ha gli occhi.
export function ritratto(nome) {
  const specie = nome === 'Nodo di Biancori' ? 'Biancore' : nome;
  const r = caso(hash(nome) % 99999 + 1), v = `hsl(${75 + r() * 60} ${30 + r() * 22}% ${30 + r() * 14}%)`; let s = '';
  if (nome === 'Quercis') s = `<rect width="100" height="120" fill="#5a3823"/>${[10, 24, 40, 60, 77, 91].map(x => `<path d="M${x} 0C${x + 12} 40 ${x - 12} 80 ${x} 120" stroke="#3a2214" stroke-width="4" fill="none"/>`).join('')}<path d="M24 50q13-15 26 0q-13 11-26 0M52 50q13-15 26 0q-13 11-26 0" fill="#f7c65c"/><circle cx="37" cy="50" r="4"/><circle cx="65" cy="50" r="4"/><path d="M34 84q16 9 34-1" stroke="#2a170d" stroke-width="5" fill="none"/>`;
  else if (specie === 'Tritumo') s = `<ellipse cx="50" cy="74" rx="36" ry="26" fill="#6d5a3c"/>${[26, 38, 50, 62, 74].map(x => `<path d="M${x} 50q8 24 0 48" stroke="#3b2f1f" stroke-width="4" fill="none"/>`).join('')}<path d="M18 92l-6 12M34 98l-3 12M66 98l3 12M82 92l6 12" stroke="#3b2f1f" stroke-width="5"/>`;
  else if (specie === 'Melaro') s = `<ellipse cx="26" cy="46" rx="20" ry="12" fill="#fff8" transform="rotate(28 26 46)"/><ellipse cx="74" cy="46" rx="20" ry="12" fill="#fff8" transform="rotate(-28 74 46)"/><circle cx="50" cy="68" r="29" fill="#d9a23b"/><path d="M23 60h54M22 74h56" stroke="#5a3a15" stroke-width="8"/>`;
  else if (specie === 'Biancore') for (let i = 0; i < 26; i++) { const x = 18 + r() * 64; s += `<path d="M50 ${26 + r() * 20}C${50 + (x - 50) * .8} 44 ${50 + (x - 50) * 1.5} 84 ${50 + (x - 50) * 1.2} 114" stroke="hsl(260 12% ${76 + r() * 20}%)" stroke-width="${2 + r() * 3}" fill="none"/>`; }
  else {
    s = `<path d="M40 62q10 -6 20 0l4 34q10 8 20 14M60 96L62 116M40 62l-4 34q-10 8-20 14M40 96l-2 20" fill="#7b4527" stroke="#7b4527" stroke-width="8" stroke-linecap="round"/><path d="M36 70q-20 0-22 20M64 70q22-2 22-26" stroke="#7b4527" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 30; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 27; s += `<circle cx="${50 + Math.cos(a) * d}" cy="${37 + Math.sin(a) * d * .85}" r="${7 + r() * 4}" fill="${v}" style="filter:brightness(${.75 + r() * .6})"/>`; }
    s += '<circle cx="50" cy="76" r="8" fill="#ffd34d"/><circle cx="50" cy="76" r="14" fill="#ffb52e" opacity=".3"/>';
  }
  return `<svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true">${s}</svg>`;
}
export const FORME = { v: '<circle cx="50" cy="50" r="38" fill="#10201acc" stroke="#e9d9ae" stroke-width="9"/>', i: '<path d="M50 3l11 21 23-8-8 23 21 11-21 11 8 23-23-8-11 21-11-21-23 8 8-23L3 50l21-11-8-23 23 8z" fill="#3a1510dd" stroke="#e08b6f" stroke-width="4"/>', s: '<path d="M6 88V54a44 44 0 0 1 88 0v34z" fill="#2c3d1fdd" stroke="#c7dc92" stroke-width="7"/>', e: '<path d="M50 5L95 44H85V93H15V44H5Z" fill="#6d4318ee" stroke="#ffd98a" stroke-width="5" stroke-linejoin="round"/><path d="M38 93V68a12 12 0 0 1 24 0v25z" fill="#ffd98a"/><circle cx="50" cy="38" r="8" fill="#ffd98a"/>' };
