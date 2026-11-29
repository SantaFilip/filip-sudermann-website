// Prueft src/pitch/potenzial.js gegen das Beispiel im Excel-Rechner
// ("Max Mustermann") und die Abweichungen seit 26.11.2026 (VIP hoechstens 15
// Kaeufer, VIP-Preis nach Score). Aufruf: node scripts/pitch-rechner-test.mjs
import assert from 'node:assert/strict';
import { rechne, vipPreis, berechnePotenzial } from '../src/pitch/potenzial.js';
import { readdirSync } from 'node:fs';

const ordner = new URL('../src/pitch/creators/', import.meta.url);
const CREATORS = await Promise.all(readdirSync(ordner).filter((d) => d.endsWith('.js') && d !== 'index.js')
  .map(async (d) => (await import(new URL(d, ordner))).default));

const r = rechne({ follower: 50000, likes: 1201, kommentare: 160, views: 62000, preisLow: 39, preisHigh: 299 });
const nah = (ist, soll) => assert.ok(Math.abs(ist - soll) < 0.01, `${ist} != ${soll}`);
nah(r.engagementRate, 0.02722);
assert.equal(r.score, 100);
assert.equal(r.kaeufer.low, 184); // Excel: 368, Abo-Quote halbiert
assert.equal(r.kaeufer.high, 15); // 10 % von 184 = 18, gedeckelt auf 15 (Excel: 123)
nah(r.brutto.gesamt, 184 * 39 + 15 * 299);
nah(r.netto.gesamt, (184 * 39 + 15 * 299) * 0.9);
nah(r.mrr, 184 * 39 * 0.85);
assert.equal(r.label, '🔥 Heiß – sehr kaufbereite Audience');

assert.equal(vipPreis(100), 1000);
assert.equal(vipPreis(100, true), 2000);
assert.equal(vipPreis(25), 1000);
assert.equal(vipPreis(24, true), 500);

// Jede Datendatei muss den VIP-Preis passend zu ihrem Score haben
for (const c of CREATORS) {
  const { score } = berechnePotenzial(c);
  assert.equal(c.premium[0].price, vipPreis(score, Boolean(c.vipHoch)), `${c.slug}: VIP-Preis ${c.premium[0].price} statt ${vipPreis(score, Boolean(c.vipHoch))} (Score ${score}, vipHoch ${Boolean(c.vipHoch)})`);
}
// Regel seit 29.11.2026: Jede Plattform, die im Kopfkommentar einer Datendatei
// mit Follower- oder Abozahl steht, muss auch in reach stehen. Ausnahme: Der
// Satz begruendet ausdruecklich, warum nicht ("nicht als Kanal", "nicht
// gezaehlt", "gehoert jemand anderem" ...), erkennbar am Wort "nicht".
// Anlass: Jessicas YouTube-Kanal stand nur im Kommentar, nicht im Deck.
const PLATTFORMEN = ['Instagram', 'TikTok', 'YouTube'];
for (const d of readdirSync(ordner).filter((x) => x.endsWith('.js') && x !== 'index.js')) {
  const quelle = (await import('node:fs')).readFileSync(new URL(d, ordner), 'utf8');
  const kopf = quelle.slice(0, quelle.indexOf('export default'))
    .split('\n').filter((z) => z.trim().startsWith('//')).map((z) => z.replace(/^\s*\/\/\s?/, '')).join(' ');
  const c = CREATORS.find((x) => `${x.slug}.js` === d);
  const imDeck = c.reach.map((x) => x.platform);
  for (const satz of kopf.split(/\.\s+(?=[A-ZÄÖÜ])/)) {
    const p = PLATTFORMEN.find((pl) => satz.trimStart().startsWith(pl));
    if (!p || imDeck.includes(p) || /nicht/i.test(satz)) continue;
    assert.ok(!/\d[\d.,]*\s*(Tsd\.|K)?\s*(Follower|Abos)/.test(satz), `${c.slug}: ${p} steht im Kopfkommentar mit Zahl, fehlt aber in reach: "${satz.trim().slice(0, 120)}"`);
  }
}

console.log('Rechner stimmt (Excel-Basis mit Abo-Quote 0,375 %, VIP 10 % der Abo-Kaeufer, max. 15, VIP-Preis-Regel).');
