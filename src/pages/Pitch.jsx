import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, Check, Gift, GraduationCap, HeartHandshake, Link2, Mic, Sparkles, Users, X } from 'lucide-react';
import PageNotFound from '@/lib/PageNotFound';
import { IMAGES } from '@/lib/links';
import { findeCreator } from '@/pitch/creators';
import { berechnePotenzial, euro, kurz } from '@/pitch/potenzial';
import SystemDiagramm from '@/pitch/SystemDiagramm';
import { ProfilMockup, SkoolMockup, SkoolMini, WebsiteMockup, CommunityFeed, Classroom, Kalender } from '@/pitch/Mockups';
import { REFERENZEN } from '@/pitch/referenzen';
import { useLanguage } from '@/lib/i18n/LanguageContext';

// Belege fuer "Wer ist Filip?". Screenshots nach public/pitch/filip/ legen;
// fehlt eine Datei, bleibt der Platz live leer und zeigt lokal einen Hinweis.
const BELEGE = [
  { src: '/pitch/filip/skool-games-1.webp', alt: 'Instagram-Profil von Phil Dörrenhaus' },
  { src: '/pitch/filip/skool-games-2.webp', alt: 'Instagram-Profil von Jonas Eidenschink' },
  { src: '/pitch/filip/skool-games-video.webp', alt: 'Skool-Community Manifestation Masterclass' },
  { src: '/pitch/filip/leaderboard.webp', alt: 'Skool-Games-Leaderboard Q3 2025 mit Marcin Teodoru auf Platz 3' },
];

function Beleg({ src, alt, neu }) {
  const [fehlt, setFehlt] = useState(false);
  if (fehlt) {
    if (!import.meta.env.DEV) return null;
    return <div className="flex aspect-[4/3] items-center justify-center rounded border border-dashed border-black/30 p-2 text-center text-[10px] text-black/50">{src}</div>;
  }
  return <img src={src} alt={alt} onError={() => setFehlt(true)} className={`w-full bg-white object-cover ${neu ? 'rounded-lg shadow-[0_4px_14px_-6px_rgba(30,70,40,0.35)] ring-1 ring-black/5' : 'rounded border border-black/10 shadow-sm'}`} />;
}

// Jede Sektion hat feste Board-Masse wie in Figma. Unter Desktop-Breite wird
// sie als Ganzes verkleinert statt umzubrechen, damit sie 1:1 aussieht.
const DESKTOP = 1024;
const RAND = 32;
// Breite aller Spalten nebeneinander: Sektionen + 4 Abstaende + Rand links/rechts.
// Rand 120 px (29.11.2026, Filip): Freiraum aussen zum Rein- und Rauszoomen im Loom.
const BOARD_RAND = 120;
const BOARD_BREITE = 440 + 400 + 460 + 560 + 560 + 4 * 40 + 2 * BOARD_RAND;

function useFensterBreite() {
  const [vw, setVw] = useState(() => window.innerWidth);
  useEffect(() => {
    const neu = () => setVw(window.innerWidth);
    window.addEventListener('resize', neu);
    return () => window.removeEventListener('resize', neu);
  }, []);
  return vw;
}

function Passform({ breite, className = '', children, ...rest }) {
  const vw = useFensterBreite();
  const zoom = vw < DESKTOP ? Math.min(1, (vw - RAND) / breite) : 1;
  return (
    <section {...rest} className={`shrink-0 self-center lg:self-start ${className}`} style={{ width: breite, zoom }}>
      {children}
    </section>
  );
}

// Kein Pitch landet bei Google: Seiten sind nur per Link gedacht
function useNurPerLink(titel) {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const vorher = document.title;
    document.title = titel;
    return () => { meta.remove(); document.title = vorher; };
  }, [titel]);
}

const Punkt = ({ gut, neu, children }) => (
  <li className="flex items-start gap-3">
    {neu ? (
      <span className={`mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${gut ? 'bg-gradient-to-b from-[#7fcf86] to-[#4fa957]' : 'bg-gradient-to-b from-[#ef8a7c] to-[#d65a4b]'} shadow-[0_2px_6px_-2px_rgba(0,0,0,0.35)]`}>
        {gut ? <Check size={10} strokeWidth={3.5} className="text-white" /> : <X size={10} strokeWidth={3.5} className="text-white" />}
      </span>
    ) : (
    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${gut ? 'border-[#5dbb63] bg-[#d6f1d6]' : 'border-[#d9453a] bg-[#e8574a]'}`}>
      {gut ? <Check size={11} strokeWidth={3} className="text-[#3a8f40]" /> : <X size={11} strokeWidth={3} className="text-white" />}
    </span>
    )}
    <span>{children}</span>
  </li>
);

const Kanal = ({ neu, children }) => (
  <span className={`flex min-h-[34px] items-center justify-center whitespace-nowrap px-2.5 text-center text-[11px] font-semibold ${neu ? 'rounded-full bg-white/90 px-3 text-[#5a4630] shadow-[0_3px_10px_-4px_rgba(120,80,30,0.35)] ring-1 ring-[#e9d3ad]' : 'bg-white shadow-sm'}`}>{children}</span>
);

// Prototyp "design=neu": weichere, hochwertigere Boxen (abgerundet, Verlauf,
// weiche Schatten, Serifen-Titel). Altes Design bleibt Standard.
const BOX_NEU = {
  gelb: 'rounded-[28px] border border-white/80 bg-gradient-to-b from-[#fffaf1] via-[#fdf1dc] to-[#f7e2bf] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_30px_60px_-24px_rgba(110,70,20,0.45),0_10px_24px_-12px_rgba(110,70,20,0.25)]',
  // Neutrale Glas-Karten fuer System und Funnel, damit Gelb und Gruen die Akzente bleiben
  glas: 'rounded-[28px] border border-white/80 bg-gradient-to-b from-white/85 to-white/60 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_30px_60px_-24px_rgba(60,40,80,0.35),0_10px_24px_-12px_rgba(60,40,80,0.18)]',
  lila: 'rounded-[28px] border border-white/80 bg-gradient-to-b from-[#fcfaff] via-[#f3eefd] to-[#e4dbf8] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_30px_60px_-24px_rgba(70,40,130,0.4),0_10px_24px_-12px_rgba(70,40,130,0.2)]',
  tuerkis: 'rounded-[28px] border border-white/80 bg-gradient-to-b from-[#f5fdfd] via-[#e3f6f6] to-[#cdeceb] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_30px_60px_-24px_rgba(20,90,95,0.4),0_10px_24px_-12px_rgba(20,90,95,0.2)]',
  gruen: 'rounded-[28px] border border-white/80 bg-gradient-to-b from-[#f6fcf6] via-[#e6f5e8] to-[#cfe8d3] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_30px_60px_-24px_rgba(30,80,45,0.45),0_10px_24px_-12px_rgba(30,80,45,0.25)]',
};
const Titel = ({ children }) => (
  <h2 className="text-center font-heading text-[34px] font-semibold leading-none tracking-tight text-[#2a2218]">{children}</h2>
);
const Akzent = ({ children, farbe = 'gold' }) => (
  // pr: Platz fuer die Ueberhaenge der Kursiven, sonst schneidet bg-clip-text das Ende ab (z. B. "Filip?")
  <span className={`bg-clip-text pr-[0.14em] italic text-transparent ${farbe === 'gold' ? 'bg-gradient-to-r from-[#b9652a] via-[#e0893f] to-[#c9772f]' : 'bg-gradient-to-r from-[#2f7a3c] to-[#4fa957]'}`}>{children}</span>
);
const Trenner = ({ farbe }) => (
  <div className="mx-auto mt-2.5 flex items-center justify-center gap-2" aria-hidden="true">
    <span className="h-px w-10" style={{ background: `linear-gradient(90deg, transparent, ${farbe})` }} />
    <span className="h-1.5 w-1.5 rotate-45" style={{ background: farbe }} />
    <span className="h-px w-10" style={{ background: `linear-gradient(270deg, transparent, ${farbe})` }} />
  </div>
);
const Innen = ({ children, className = '' }) => (
  <div className={`rounded-2xl bg-white/55 px-3.5 py-3 ring-1 ring-white/80 ${className}`}>{children}</div>
);

const Etikett = ({ neu, children, className = '' }) => (
  <span className={`inline-block font-bold text-white ${neu ? 'rounded-full bg-gradient-to-b from-[#3a3340] to-[#16121a] px-6 py-2 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)] ring-1 ring-white/20' : 'rounded-md bg-[#111] px-4 py-2'} ${className}`}>{children}</span>
);

// Bestehende Angebote des Creators (Filip, 01.12.2026): alles, was hinter dem
// Instagram-Link steckt - Mitgliedschaft, Podcast, Kurse, Buecher, bezahlte
// Sessions, Gratis-Einstieg. Affiliate nur als "vorhanden", ohne Details.
// Datenfeld: angebote: [{ art, titel, detail? }]
const ANGEBOT_ICON = {
  Mitgliedschaft: Users, Community: Users, Podcast: Mic, Kurs: GraduationCap, Buch: BookOpen,
  Session: HeartHandshake, Coaching: HeartHandshake, Retreat: HeartHandshake, Produkt: Sparkles, Gratis: Gift, Affiliate: Link2,
};
function Angebote({ c, neu }) {
  if (!c.angebote?.length) return null;
  return (
    <div className={neu ? 'mt-4 rounded-2xl bg-white/55 px-3.5 py-3 ring-1 ring-white/80' : 'mt-4 bg-white/70 px-3 py-2.5'}>
      <h3 className={neu ? 'font-body text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#7a5a35]' : 'font-body text-[13px] font-bold'}>Deine bestehenden Angebote</h3>
      <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2.5">
        {c.angebote.map((a) => {
          const Icon = ANGEBOT_ICON[a.art] || Sparkles;
          return (
            <li key={`${a.art}-${a.titel}`} className="flex items-start gap-2">
              <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${neu ? 'bg-gradient-to-b from-[#f3c98f] to-[#d58a45] text-white shadow-[0_3px_8px_-3px_rgba(110,70,20,0.6)]' : 'bg-[#f2621d] text-white'}`}>
                <Icon size={12} strokeWidth={2.5} />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-[9px] font-bold uppercase tracking-[0.08em] text-[#9a7a52]">{a.art}</span>
                <span className="block text-[11px] font-semibold text-[#2a2218]">{a.titel}</span>
                {a.detail && <span className="block text-[10px] text-[#6b5a45]">{a.detail}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Vergleich, wenn der Creator schon eine bezahlte Community auf Steady hat
// (Filip, 01.12.2026; Zahlen aus den offiziellen Preis- und Funktionsseiten,
// Stand 12/2026). Bei Skool oder Circle gibt es kein Deck, nur eine Meldung.
// Datenfeld: bestand: { plattform: 'Steady', name, preis }
const STEADY_VS_SKOOL = [
  ['Monatliche Fixkosten', '0 €', 'ab 9 $'],
  ['Gebühr pro Zahlung', '10 % + 1–3 %', '2,9–10 % + 0,30 $'],
  ['Community-Forum', 'nur in der App', true],
  ['Kurse (Classroom)', false, true],
  ['Live-Calls & Kalender', false, true],
  ['Leaderboard & Levels', false, true],
  ['Premium-Audios & Podcast', true, 'eingeschränkt'],
];
function Zelle({ wert, neu }) {
  if (wert === true || wert === false) {
    return (
      <span className="flex justify-center">
        <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-full ${wert ? 'bg-gradient-to-b from-[#7fcf86] to-[#4fa957]' : 'bg-gradient-to-b from-[#ef8a7c] to-[#d65a4b]'} ${neu ? 'shadow-[0_2px_6px_-2px_rgba(0,0,0,0.35)]' : ''}`}>
          {wert ? <Check size={10} strokeWidth={3.5} className="text-white" /> : <X size={10} strokeWidth={3.5} className="text-white" />}
        </span>
      </span>
    );
  }
  return <span className="block text-center">{wert}</span>;
}
function PlattformVergleich({ c, neu }) {
  if (c.bestand?.plattform !== 'Steady') return null;
  const b = c.bestand;
  return (
    <Passform breite={460} data-export="3b-steady-vs-skool" className={neu ? `px-6 py-6 ${BOX_NEU.glas}` : 'border border-[#ddd] bg-white px-5 py-5'}>
      {neu
        ? <Titel>Steady <Akzent>vs.</Akzent> Skool</Titel>
        : <h2 className="font-body text-[30px] font-bold tracking-tight">Steady <span className="text-[#f2621d]">vs.</span> Skool</h2>}
      {neu && <Trenner farbe="#d58a45" />}
      <p className="mt-3 text-center text-[13px] font-semibold text-[#3d3020]">
        {b.name} heute: {euro(b.preis)}/Monat auf Steady
      </p>
      <div className={`mt-4 overflow-hidden ${neu ? 'rounded-2xl bg-white/70 ring-1 ring-white/80' : 'border border-[#eee]'}`}>
        <div className="grid grid-cols-[1.35fr_1fr_1fr] items-center bg-black/[0.04] px-3 py-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#5a4630]">
          <span>Funktion</span><span className="text-center">Steady</span><span className="text-center">Skool</span>
        </div>
        {STEADY_VS_SKOOL.map(([f, steady, skool]) => (
          <div key={f} className="grid grid-cols-[1.35fr_1fr_1fr] items-center border-t border-black/5 px-3 py-2 text-[12.5px] text-[#2a2218]">
            <span className="font-semibold">{f}</span><Zelle wert={steady} neu={neu} /><Zelle wert={skool} neu={neu} />
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-center text-[12.5px] leading-snug">
        <p className={`${neu ? 'rounded-xl bg-white/55 ring-1 ring-white/80' : 'bg-[#f6f6f6]'} px-3 py-2.5`}><b>Steady</b> monetarisiert eine Audience: Deine Hörerinnen zahlen für Inhalte.</p>
        <p className={`${neu ? 'rounded-xl bg-white/55 ring-1 ring-white/80' : 'bg-[#f6f6f6]'} px-3 py-2.5`}><b>Skool</b> monetarisiert eine Community: Austausch, Kurse und Live-Calls halten sie.</p>
      </div>
      <p className="mt-3 text-center text-[10px] text-[#8a7a66]">Quelle: offizielle Preis- und Funktionsübersichten, Stand 12/2026</p>
    </Passform>
  );
}

function Portfolio({ c, neu }) {
  if (neu) return <PortfolioNeu c={c} />;
  return (
    <Passform breite={440} data-export="1-instagram-portfolio" className="flex flex-col border border-[#f0b183] bg-[#fdf0d8] px-5 py-4 lg:!self-stretch">
      <h2 className="text-center font-body text-[26px] font-bold tracking-tight">
        {c.possessive} <span className="text-[#f2621d]">Creator Portfolio</span>
      </h2>
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
        <div className="space-y-1.5">{c.channelsLeft.map((k) => <Kanal key={k}>{k}</Kanal>)}</div>
        {c.bilder?.instagram
          ? <img src={c.bilder.instagram} alt={`Instagram-Profil von ${c.handle}`} className="w-full rounded-md shadow-lg" />
          : <ProfilMockup c={c} />}
        <div className="space-y-1.5">{c.channelsRight.map((k) => <Kanal key={k}>{k}</Kanal>)}</div>
      </div>
      <Angebote c={c} />

      <h3 className="mt-5 font-body text-[13px] font-bold">Deine bisherigen Stärken</h3>
      <ul className="mt-2 space-y-2 pl-2 text-[11.5px] leading-snug">{c.strengths.map((s) => <Punkt key={s} gut>{s}</Punkt>)}</ul>
      <h3 className="mt-4 font-body text-[13px] font-bold">Opportunitätskosten im Marketing</h3>
      <ul className="mt-2 space-y-2 pl-2 text-[11.5px] leading-snug">{c.opportunities.map((s) => <Punkt key={s}>{s}</Punkt>)}</ul>

      <h3 className="mt-5 font-body text-[18px] font-bold tracking-tight">Konkrete Verbesserungen</h3>
      <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-4">
        <div className="flex flex-col">
          <div className="overflow-hidden"><SkoolMini c={c} /></div>
          <p className="mt-auto pt-2 text-center text-[10.5px] font-bold leading-snug">{c.improvements.community}</p>
        </div>
        <div className="text-center">
          <p className="text-[10.5px] font-bold leading-snug">{REFERENZEN[c.referenz].titel}</p>
          <img src={REFERENZEN[c.referenz].bild} alt="" className="mt-1.5 max-h-[118px] w-full rounded-sm object-cover shadow-md" />
          <p className="mt-1 text-[12px]">{REFERENZEN[c.referenz].handle}</p>
        </div>
      </div>
    </Passform>
  );
}

function PortfolioNeu({ c }) {
  const Sub = ({ children }) => <h3 className="font-body text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#7a5a35]">{children}</h3>;
  return (
    <Passform breite={440} data-export="1-instagram-portfolio" className={`flex flex-col px-5 py-5 lg:!self-stretch ${BOX_NEU.gelb}`}>
      <Titel>{c.possessive} <Akzent>Creator Portfolio</Akzent></Titel>
      <Trenner farbe="#d58a45" />
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
        <div className="space-y-1.5">{c.channelsLeft.map((k) => <Kanal key={k} neu>{k}</Kanal>)}</div>
        <div className="overflow-hidden rounded-xl shadow-[0_14px_30px_-14px_rgba(110,70,20,0.55)] ring-1 ring-black/5">
          {c.bilder?.instagram
            ? <img src={c.bilder.instagram} alt={`Instagram-Profil von ${c.handle}`} className="w-full" />
            : <ProfilMockup c={c} />}
        </div>
        <div className="space-y-1.5">{c.channelsRight.map((k) => <Kanal key={k} neu>{k}</Kanal>)}</div>
      </div>
      <Angebote c={c} neu />

      <Innen className="mt-4">
        <Sub>Deine bisherigen Stärken</Sub>
        <ul className="mt-2 space-y-2 text-[11.5px] leading-snug">{c.strengths.map((s) => <Punkt key={s} gut neu>{s}</Punkt>)}</ul>
        <div className="my-3 h-px bg-gradient-to-r from-transparent via-[#e2c79c] to-transparent" />
        <Sub>Opportunitätskosten im Marketing</Sub>
        <ul className="mt-2 space-y-2 text-[11.5px] leading-snug">{c.opportunities.map((s) => <Punkt key={s} neu>{s}</Punkt>)}</ul>
      </Innen>

      <h3 className="mt-4 text-center font-heading text-[22px] font-semibold tracking-tight text-[#2a2218]">Konkrete <Akzent>Verbesserungen</Akzent></h3>
      <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-4">
        <div className="flex flex-col">
          <div className="overflow-hidden rounded-xl shadow-[0_10px_24px_-12px_rgba(110,70,20,0.5)] ring-1 ring-black/5"><SkoolMini c={c} /></div>
          <p className="mt-auto pt-2 text-center text-[10.5px] font-semibold leading-snug text-[#3d3020]">{c.improvements.community}</p>
        </div>
        <div className="text-center">
          <p className="text-[10.5px] font-semibold leading-snug text-[#3d3020]">{REFERENZEN[c.referenz].titel}</p>
          <img src={REFERENZEN[c.referenz].bild} alt="" className="mt-1.5 max-h-[118px] w-full rounded-xl object-cover shadow-[0_10px_24px_-12px_rgba(110,70,20,0.5)]" />
          <p className="mt-1 text-[12px] text-[#7a5a35]">{REFERENZEN[c.referenz].handle}</p>
        </div>
      </div>
    </Passform>
  );
}

function WerIstFilip({ c, neu }) {
  const p = berechnePotenzial(c);
  const k = c.kennzahlen;
  const stellen = String(Math.round(p.netto.gesamt)).length;
  const zeilen = [
    ['Käufer', p.kaeufer, (n) => String(n)],
    ['Umsatz brutto', p.brutto, euro],
    ['– Kosten (10 %)', p.gebuehren, euro],
    ['Umsatz netto', p.netto, euro],
  ];
  const Zeile = ({ label, wert, fett }) => (
    <div className={`flex justify-between gap-1 border-b border-black/5 px-1.5 py-px ${fett ? 'font-bold' : ''}`}><span>{label}</span><span>{wert}</span></div>
  );
  const Kopf = ({ children }) => <p className="bg-[#1d2a5a] px-1.5 py-0.5 font-bold uppercase text-white">{children}</p>;
  // Kompakt wie im Figma-Original: Fotos, Belege, unten Text links und Rechner rechts
  const foto = neu
    ? 'aspect-square w-full rounded-2xl border-4 border-white object-cover shadow-[0_14px_30px_-12px_rgba(30,70,40,0.5)]'
    : 'aspect-square w-full rounded-md border-[3px] border-white object-cover shadow-md';
  return (
    <Passform breite={400} className={`p-5 lg:!self-stretch ${neu ? BOX_NEU.gruen : 'border border-[#9ed8a4] bg-[#ddf5df]'}`}>
      {neu ? (
        <>
          <Titel>Wer ist <Akzent farbe="gruen">Filip?</Akzent></Titel>
          <Trenner farbe="#5aa564" />
          <p className="mt-2.5 text-center text-[12.5px] font-semibold leading-snug text-[#24402a]">Ich kooperiere mit Creatorn &amp; helfe ihnen, Angebote effektiv zu skalieren &amp; zu monetarisieren</p>
        </>
      ) : (
        <>
          <h2 className="text-center font-body text-[26px] font-bold tracking-tight">Wer ist Filip?</h2>
          <p className="mt-1.5 text-center text-[12.5px] font-bold leading-snug">Ich kooperiere mit Creatorn &amp; helfe ihnen Angebote effektiv zu skalieren &amp; monetarisieren</p>
        </>
      )}
      <div className="mt-4 grid grid-cols-2 gap-6 px-8">
        <img src={IMAGES.filipBuehne} alt="Filip Sudermann auf der Bühne" className={`${foto} ${neu ? '-rotate-2' : ''}`} />
        <img src={IMAGES.filipStrand} alt="Filip bei der Arbeit am Strand" className={`${foto} ${neu ? 'rotate-2' : ''}`} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">{BELEGE.slice(0, 2).map((b) => <Beleg key={b.src} {...b} neu={neu} />)}</div>
      <p className={`mt-1.5 text-[11px] font-bold ${neu ? 'text-center text-[#24402a]' : ''}`}>{neu ? '🏆 ' : ''}Skool Games gewonnen, mit Phil &amp; Jonas</p>
      <div className="mt-1.5 grid grid-cols-[1.35fr_1fr] items-start gap-2">
        {BELEGE.slice(2, 3).map((b) => <Beleg key={b.src} {...b} neu={neu} />)}
        <div className="row-span-2">{BELEGE.slice(3).map((b) => <Beleg key={b.src} {...b} neu={neu} />)}</div>
        <div className="flex flex-col justify-center gap-2 pt-1">
          <p className={`text-center font-bold leading-snug ${neu ? 'font-heading text-[16px] text-[#24402a]' : 'text-[12px]'}`}>Bis zu {stellen}-stellige Umsätze möglich</p>
          <div data-export="2-potenzial-rechner" className={`overflow-hidden bg-white text-[6.5px] leading-[1.35] ${neu ? 'rounded-xl shadow-[0_10px_24px_-12px_rgba(29,42,90,0.45)] ring-1 ring-[#1d2a5a]/15' : 'rounded border border-[#1d2a5a]/30'}`}>
            <Kopf>Engagement Score · {k.hauptplattform}</Kopf>
            <Zeile label={`Follower ${k.hauptplattform}`} wert={kurz(p.follower)} />
            <Zeile label="Ø Likes / Kommentare" wert={`${kurz(k.likes)} / ${k.kommentare.toLocaleString('de-DE', { maximumFractionDigits: 1 })}`} />
            <Zeile label="Ø Views pro Post" wert={kurz(k.views)} />
            <Zeile label="Engagement Rate" wert={`${(p.engagementRate * 100).toLocaleString('de-DE', { maximumFractionDigits: 2 })} %`} />
            <div className="flex justify-between gap-1 whitespace-nowrap bg-[#e9edf7] px-1.5 py-0.5 font-bold"><span>⚡ Score {p.score} / 100</span><span>{p.label.split(' – ')[0]}</span></div>
            <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-0.5 bg-[#1d2a5a] px-1.5 py-0.5 font-bold uppercase text-white">
              <span>Potenzial</span><span className="text-right">{c.community.price} €</span><span className="text-right">{c.premium[0].price} €</span><span className="text-right">Gesamt</span>
            </div>
            {zeilen.map(([label, werte, format]) => (
              <div key={label} className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-0.5 border-b border-black/5 px-1.5 py-px">
                <span className="truncate">{label}</span><span className="text-right">{format(werte.low)}</span><span className="text-right">{format(werte.high)}</span><span className="text-right font-semibold">{format(werte.gesamt)}</span>
              </div>
            ))}
            <div className="grid grid-cols-2 bg-[#d6f1d6] text-center font-bold">
              <div className="border-r border-black/10 py-1"><p className="text-[5.5px] uppercase">Launch netto</p><p className="text-[9px]">{euro(p.netto.gesamt)}</p></div>
              <div className="py-1"><p className="text-[5.5px] uppercase">MRR nach Churn</p><p className="text-[9px]">{euro(p.mrr)}</p></div>
            </div>
            <p className="px-1.5 py-0.5 text-[5px] text-black/50">Schätzung nach öffentlichen Daten (Stand {k.stand}), Ø der letzten {k.posts} Posts.</p>
          </div>
        </div>
      </div>
    </Passform>
  );
}

function BestesSystem({ c, neu }) {
  if (neu) {
    return (
      <Passform breite={460} data-export="3-marketing-system" className={`px-6 py-6 ${BOX_NEU.glas}`}>
        <Titel>Das <Akzent>Beste</Akzent> System für dich</Titel>
        <Trenner farbe="#d58a45" />
        <div className="mt-5"><SystemDiagramm c={c} /></div>
        <Innen className="mt-6 bg-white/70">
          <h3 className="font-body text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#7a5a35]">Wieso es besonders effektiv ist</h3>
          <ul className="mt-3 space-y-4 text-[14px] font-semibold leading-snug text-[#2a2218]">{c.gruende.map((g) => <Punkt key={g} gut neu>{g}</Punkt>)}</ul>
        </Innen>
      </Passform>
    );
  }
  return (
    <Passform breite={460} data-export="3-marketing-system" className="p-2">
      <h2 className="font-body text-[30px] font-bold tracking-tight">Das <span className="text-[#f2621d]">Beste</span> System für dich</h2>
      <div className="mt-6"><SystemDiagramm c={c} /></div>
      <h3 className="mt-8 font-body text-[15px] font-bold">Wieso es besonders effektiv ist:</h3>
      <ul className="mt-5 space-y-6 pl-2 text-[15px] font-semibold">{c.gruende.map((g) => <Punkt key={g} gut>{g}</Punkt>)}</ul>
    </Passform>
  );
}

function Funnel({ c, neu }) {
  const bausteine = [['Community', CommunityFeed], ['Classroom', Classroom], ['Calendar', Kalender]];
  if (neu) {
    // Karte mit 20 px Innenabstand: (560 - 40 - 2 x 8 px) / 3 = 168 px je Kachel
    return (
      <Passform breite={560} className={`p-5 ${BOX_NEU.glas}`}>
        <div className="text-center"><Etikett neu className="text-[16px]">Funnel (Skool)</Etikett></div>
        <div className="mt-5 overflow-hidden rounded-2xl shadow-[0_18px_40px_-18px_rgba(40,30,60,0.5)] ring-1 ring-black/5" data-export="4-skool-template"><SkoolMockup c={c} /></div>
        <div className="mt-8 text-center"><Etikett neu className="text-[16px]">Fulfillment (The 3C’s)</Etikett></div>
        <div className="mt-4 grid grid-cols-3 gap-2" style={{ '--kachel-zoom': 168 / 520 }}>
          {bausteine.map(([titel, Baustein]) => (
            <div key={titel}>
              <p className="mb-1.5 text-center text-[11px] font-bold uppercase tracking-[0.08em] text-[#4a3f55]">{titel}</p>
              <div className="overflow-hidden rounded-xl bg-white shadow-[0_10px_24px_-12px_rgba(40,30,60,0.45)] ring-1 ring-black/5"><Baustein c={c} /></div>
            </div>
          ))}
        </div>
      </Passform>
    );
  }
  return (
    <Passform breite={560}>
      <div className="text-center"><Etikett className="text-[17px]">Funnel (Skool)</Etikett></div>
      <div className="mt-5" data-export="4-skool-template"><SkoolMockup c={c} /></div>
      <div className="mt-10 bg-[#111] py-2.5 text-center text-[17px] font-bold text-white">Fulfillment (The 3C’s)</div>
      {/* 3 gleich grosse Kacheln: (560 - 2 x 8 px Abstand) / 3 = 181 px von 520 px */}
      <div className="mt-4 grid grid-cols-3 gap-2" style={{ '--kachel-zoom': 181 / 520 }}>
        {bausteine.map(([titel, Baustein]) => (
          <div key={titel}>
            <p className="mb-1 text-[11px] font-bold">{titel}</p>
            <div className="overflow-hidden rounded border border-black/10 shadow-sm"><Baustein c={c} /></div>
          </div>
        ))}
      </div>
    </Passform>
  );
}

// Filips Standardangebot, gleich fuer alle Creator (Texte von der Startseite)
// Filips Co-op Roadmap, gleich fuer alle Creator. Standard: 2 x 2 Phasen mit
// Pfeilen in Lesereihenfolge. stil 'liste' = schlichte nummerierte Liste.
// Ohne Website-Entwurf steht sie etwa auf halber Hoehe des Skool-Mockups.
const ROADMAP = ['Marktforschung', 'Marketingkampagne', 'Automatisierung & Aufbau', 'Produktlaunch & Optimierung'];

function Phase({ nr, titel, neu }) {
  return (
    <div className={`flex h-full items-center gap-2.5 px-3 py-3 ${neu ? 'rounded-2xl bg-white/85 shadow-[0_8px_20px_-10px_rgba(70,40,130,0.45)] ring-1 ring-white' : 'rounded-lg border border-[#d9cdf5] bg-[#f7f4fd]'}`}>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white ${neu ? 'bg-gradient-to-b from-[#f08a4b] to-[#d9561a] shadow-[0_3px_8px_-2px_rgba(217,86,26,0.6)]' : 'bg-[#f2621d]'}`}>{nr}</span>
      <span className="text-[16px] font-bold leading-tight">{titel}</span>
    </div>
  );
}

const Pfeil = ({ children, className = '' }) => (
  <span className={`flex items-center justify-center text-[22px] font-bold text-[#8b7bc4] ${className}`} aria-hidden="true">{children}</span>
);

function RoadMap({ unten, stil, neu }) {
  const { t } = useLanguage();
  const anteil = t.profitShare;
  return (
    <Passform breite={stil === 'liste' ? 420 : 520} className={`lg:!self-center ${unten ? 'lg:mt-[240px]' : ''}`}>
      <div data-export="5-road-map" className={neu ? `overflow-hidden ${BOX_NEU.lila}` : 'overflow-hidden rounded-md border border-[#e8a0a0] bg-white'}>
        {neu ? (
          <div className="px-5 pt-5">
            <Titel>Co-op <Akzent>Roadmap</Akzent></Titel>
            <Trenner farbe="#8b7bc4" />
          </div>
        ) : (
          <h2 className="border-b border-[#e8a0a0] bg-[#ebe4fa] px-5 py-3 text-center font-body text-[34px] font-bold tracking-tight">Co-op Roadmap</h2>
        )}
        {stil === 'liste' ? (
          <ol className="space-y-5 px-6 py-6">
            {ROADMAP.map((schritt, i) => (
              <li key={schritt} className="flex items-baseline gap-3 text-[22px] font-bold leading-tight">
                <span className="w-6 shrink-0 text-[#f2621d]">{i + 1}.</span>
                <span>{schritt}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="grid grid-cols-[1fr_28px_1fr] items-stretch gap-y-1 px-5 py-5">
            <Phase nr={1} titel={ROADMAP[0]} neu={neu} />
            <Pfeil>→</Pfeil>
            <Phase nr={2} titel={ROADMAP[1]} neu={neu} />
            {/* Pfeil von 2 (oben rechts) zu 3 (unten links), mittig zwischen den Zeilen */}
            <span />
            <Pfeil>↙</Pfeil>
            <span />
            <Phase nr={3} titel={ROADMAP[2]} neu={neu} />
            <Pfeil>→</Pfeil>
            <Phase nr={4} titel={ROADMAP[3]} neu={neu} />
          </div>
        )}
        <p className={`px-5 py-3 text-center text-[13px] font-semibold ${neu ? 'mx-4 mb-4 rounded-2xl bg-white/60 text-[#3b2f55] ring-1 ring-white/80' : 'border-t border-[#e8a0a0] bg-[#f7f4fd]'}`}>
          Auf {anteil.titleAccent}: {anteil.workload.me} % der Arbeit bei mir, {anteil.share.you} % vom Gewinn bei dir
        </p>
      </div>
    </Passform>
  );
}

// Nur fuer Creator ohne eigene Website
function Webseite({ c, neu }) {
  return (
    <Passform breite={560} data-export="6-personal-brand-website" className={`p-5 ${neu ? BOX_NEU.tuerkis : 'bg-[#e3f7f7]'}`}>
      {neu ? (
        <>
          <Titel>Personal Brand <Akzent farbe="gruen">Website</Akzent></Titel>
          <Trenner farbe="#3f9c9a" />
        </>
      ) : (
        <h2 className="font-body text-[18px] font-bold tracking-tight">Personal Brand Website</h2>
      )}
      <div className={`mt-4 ${neu ? 'overflow-hidden rounded-2xl shadow-[0_18px_40px_-18px_rgba(20,70,75,0.55)] ring-1 ring-black/5' : ''}`}><WebsiteMockup c={c} /></div>
    </Passform>
  );
}

// Hintergrund passend zum Geschlecht des Creators (Prototyp "design=neu").
// Frau: Morgenroete in Rose, Lavendel und Gold ueber sanften Huegeln.
// Mann: Sonnenaufgang ueber Bergketten in Nebel, wie Filips Referenz.
const KORN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

// fest: am Fenster fixiert (Handy). Sonst liegt der Hintergrund auf der
// Leinwand und wird mit dem Board gezoomt wie ein Bild.
function Hintergrund({ geschlecht, fest = true }) {
  const mann = geschlecht === 'm';
  const himmel = mann
    ? 'linear-gradient(180deg, #7d8794 0%, #a7aab0 22%, #d6c6ad 46%, #f2d9ae 60%, #f7e3c0 68%, #b9b4ad 100%)'
    : 'linear-gradient(180deg, #ddd2f3 0%, #ecd6ec 24%, #f7d9df 44%, #fde2d0 62%, #fff0df 74%, #f3d6dc 100%)';
  const sonne = mann
    ? 'radial-gradient(ellipse 55% 35% at 52% 62%, rgba(255,226,170,0.95) 0%, rgba(255,210,150,0.45) 35%, transparent 70%)'
    : 'radial-gradient(ellipse 60% 40% at 50% 66%, rgba(255,226,196,0.95) 0%, rgba(255,205,190,0.5) 35%, transparent 70%)';
  const ketten = mann
    ? [
        ['#8e949a', 0.55, 'M0 230 L90 170 L160 205 L260 120 L340 180 L430 140 L520 200 L610 110 L700 175 L800 130 L900 190 L1000 150 L1100 200 L1200 140 L1200 320 L0 320 Z'],
        ['#6c737b', 0.75, 'M0 260 L120 200 L210 240 L320 175 L420 235 L540 190 L650 250 L760 185 L880 245 L990 200 L1100 250 L1200 210 L1200 320 L0 320 Z'],
        ['#3f464e', 0.9, 'M0 290 L140 240 L260 280 L400 235 L520 285 L660 245 L800 290 L940 250 L1080 290 L1200 260 L1200 320 L0 320 Z'],
      ]
    : [
        ['#e6bfd3', 0.55, 'M0 230 C150 170 300 200 450 180 C600 160 750 210 900 185 C1050 160 1130 190 1200 180 L1200 320 L0 320 Z'],
        ['#d6a9c4', 0.6, 'M0 260 C180 215 330 250 520 230 C700 210 860 255 1020 235 C1100 225 1160 240 1200 235 L1200 320 L0 320 Z'],
        ['#c49ab8', 0.55, 'M0 290 C200 265 380 285 600 272 C820 260 1000 290 1200 275 L1200 320 L0 320 Z'],
      ];
  return (
    <div className={`pointer-events-none ${fest ? 'fixed' : 'absolute'} inset-0 -z-10 overflow-hidden`} aria-hidden="true" style={{ background: himmel }}>
      <div className="absolute inset-0" style={{ background: sonne }} />
      {/* weiche Wolken- bzw. Lichtschleier; Prozent statt vh/vw, damit es auf der Leinwand gleich aussieht */}
      <div className="absolute -left-[10%] top-[8%] h-[38%] w-[60%] rounded-full blur-[90px]" style={{ background: mann ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.55)' }} />
      <div className="absolute right-[-5%] top-[18%] h-[30%] w-[45%] rounded-full blur-[90px]" style={{ background: mann ? 'rgba(240,220,190,0.45)' : 'rgba(214,190,245,0.55)' }} />
      {!mann && <div className="absolute left-[30%] top-[40%] h-[22%] w-[40%] rounded-full blur-[100px]" style={{ background: 'rgba(255,190,200,0.4)' }} />}
      <svg className="absolute bottom-0 left-0 h-[42%] w-full" viewBox="0 0 1200 320" preserveAspectRatio="none">
        {ketten.map(([farbe, deckkraft, d]) => <path key={d} d={d} fill={farbe} opacity={deckkraft} />)}
      </svg>
      {/* Dunst ueber den Ketten */}
      <div className="absolute inset-x-0 bottom-[14%] h-[18%] blur-2xl" style={{ background: mann ? 'rgba(230,225,215,0.35)' : 'rgba(255,235,240,0.45)' }} />
      <div className="absolute inset-0 opacity-[0.10] mix-blend-multiply" style={{ backgroundImage: KORN }} />
    </div>
  );
}

// Feste Kopf- und Fusszeile (zoomen nie mit) und dazwischen die Leinwand.
const KOPF_H = 64;
const FUSS_H = 45;

// Leinwand-Geometrie: auf Fensterbreite eingepasst (fit), die Leinwand fuellt die
// Buehne immer ganz aus, damit der Hintergrund nie aufhoert.
function geometrie(m, z) {
  const fit = m.w ? Math.min(1, m.w / BOARD_BREITE) : 1;
  const breite = Math.max(BOARD_BREITE, m.w / fit);
  const hoehe = Math.max(m.inhaltH, m.h / fit);
  return { fit, breite, hoehe, s: fit * z };
}
// Verschiebung so begrenzen, dass die Leinwand die Buehne nie freilegt
function begrenzen(m, v) {
  const g = geometrie(m, v.z);
  return {
    z: v.z,
    x: Math.min(0, Math.max(m.w - g.breite * g.s, v.x)),
    y: Math.min(0, Math.max(m.h - g.hoehe * g.s, v.y)),
  };
}

// Das Deck als feste Datei unter der Lupe (Filip, 29.11.2026, fuer den Loom):
// Board und Hintergrund liegen zusammen auf einer Leinwand und werden gemeinsam
// vergroessert und verschoben. Strg/Cmd + Mausrad (oder Pinch) zoomt zum
// Mauszeiger, Strg + Plus/Minus zoomt zur Mitte, Strg + 0 setzt zurueck, Ziehen
// mit der Maus oder das Mausrad verschieben.
function Buehne({ children, ebene, stil, klasse = '', leisten = [] }) {
  const buehneRef = useRef(null);
  const inhaltRef = useRef(null);
  const leinwandRef = useRef(null);
  const [mass, setMass] = useState({ w: 0, h: 0, inhaltH: 0 });
  const massRef = useRef(mass);
  massRef.current = mass;
  // Zoom und Position laufen bewusst an React vorbei: pro Mausrad-Schritt nur
  // ein transform direkt am Element, gebuendelt auf einen Frame. Waehrend der
  // Bewegung skaliert die Grafikkarte das fertige Bild (will-change), erst
  // 150 ms nach dem letzten Schritt zeichnet der Browser wieder scharf.
  const ansichtRef = useRef({ z: 1, x: 0, y: 0 });
  const leistenRef = useRef(leisten);
  leistenRef.current = leisten;

  const zeichnen = useRef(null);
  zeichnen.current = () => {
    const el = leinwandRef.current;
    if (!el) return;
    const m = massRef.current;
    const v = begrenzen(m, ansichtRef.current);
    ansichtRef.current = v;
    const g = geometrie(m, v.z);
    el.style.width = `${g.breite}px`;
    el.style.height = `${g.hoehe}px`;
    el.style.transform = `translate(${v.x}px, ${v.y + KOPF_H}px) scale(${g.s})`;
    // Kopf- und Fusszeile haengen am oberen und unteren Rand der Leinwand und
    // wandern mit wie der Hintergrund, behalten aber ihre Groesse. Ungezoomt
    // stehen sie am Bildschirmrand, beim Zoomen verlassen sie das Sichtfeld.
    const [kopf, fuss] = leistenRef.current.map((l) => l.current);
    if (kopf) kopf.style.transform = `translateY(${v.y}px)`;
    if (fuss) fuss.style.transform = `translateY(${v.y + g.hoehe * g.s - m.h}px)`;
  };

  useLayoutEffect(() => {
    const messen = () => {
      if (!buehneRef.current || !inhaltRef.current) return;
      setMass({ w: buehneRef.current.clientWidth, h: buehneRef.current.clientHeight - KOPF_H - FUSS_H, inhaltH: inhaltRef.current.offsetHeight });
    };
    messen();
    const ro = new ResizeObserver(messen);
    ro.observe(buehneRef.current);
    ro.observe(inhaltRef.current);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => { zeichnen.current(); }, [mass]);

  useEffect(() => {
    const el = buehneRef.current;
    const leinwand = leinwandRef.current;
    let frame = 0;
    let ruhe = 0;
    const setzen = (neu) => {
      const v = begrenzen(massRef.current, neu);
      ansichtRef.current = v;
      leinwand.style.willChange = 'transform';
      clearTimeout(ruhe);
      ruhe = setTimeout(() => { leinwand.style.willChange = ''; }, 150);
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; zeichnen.current(); });
    };
    const zoomen = (faktor, px, py) => {
      const m = massRef.current;
      const v = ansichtRef.current;
      const z = Math.min(4, Math.max(1, v.z * faktor));
      if (z === v.z) return;
      const q = geometrie(m, z).s / geometrie(m, v.z).s;
      setzen(begrenzen(m, { z, x: px - (px - v.x) * q, y: py - (py - v.y) * q }));
    };
    const rad = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        zoomen(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top - KOPF_H);
      } else {
        const v = ansichtRef.current;
        setzen(begrenzen(massRef.current, { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    const taste = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const r = el.getBoundingClientRect();
      if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomen(1.25, r.width / 2, r.height / 2 - KOPF_H); }
      else if (e.key === '-') { e.preventDefault(); zoomen(1 / 1.25, r.width / 2, r.height / 2 - KOPF_H); }
      else if (e.key === '0') { e.preventDefault(); setzen({ z: 1, x: 0, y: 0 }); }
    };
    let zieh = null;
    const runter = (e) => {
      if (e.button !== 0 || e.target.closest('a, button, input, textarea, select')) return;
      // Sonst startet der Browser auf Bildern sein eigenes Ziehen
      e.preventDefault();
      zieh = { x: e.clientX, y: e.clientY, v: ansichtRef.current };
      el.style.cursor = 'grabbing';
    };
    const bewegen = (e) => {
      if (!zieh) return;
      setzen(begrenzen(massRef.current, { ...zieh.v, x: zieh.v.x + e.clientX - zieh.x, y: zieh.v.y + e.clientY - zieh.y }));
    };
    const hoch = () => {
      zieh = null;
      el.style.cursor = '';
    };
    el.addEventListener('wheel', rad, { passive: false });
    el.addEventListener('mousedown', runter);
    window.addEventListener('mousemove', bewegen);
    window.addEventListener('mouseup', hoch);
    window.addEventListener('keydown', taste);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(ruhe);
      el.removeEventListener('wheel', rad);
      el.removeEventListener('mousedown', runter);
      window.removeEventListener('mousemove', bewegen);
      window.removeEventListener('mouseup', hoch);
      window.removeEventListener('keydown', taste);
    };
  }, []);

  return (
    <div ref={buehneRef} className="fixed inset-0 cursor-grab select-none overflow-hidden">
      <div ref={leinwandRef} className={`absolute left-0 top-0 isolate origin-top-left ${klasse}`} style={stil}>
        {ebene}
        <div ref={inhaltRef} className="relative w-max">{children}</div>
      </div>
    </div>
  );
}

export default function Pitch() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const c = findeCreator(slug);
  // Neues Design pro Creator per design: 'neu' in der Datendatei; ?design=neu/alt ueberschreibt
  const neu = params.get('design') ? params.get('design') === 'neu' : c?.design === 'neu';
  const geschlecht = params.get('geschlecht') || c?.geschlecht || 'w';
  // Tab-Titel = Titel des Deck-Links im Loom (Filip, 29.11.2026)
  useNurPerLink(c ? `${c.fullName} – Potenzialanalyse` : 'Seite nicht gefunden');
  const vw = useFensterBreite();
  const kopfRef = useRef(null);
  const fussRef = useRef(null);
  if (!c) return <PageNotFound />;
  const desktop = vw >= DESKTOP;
  const altStil = {
    background: c.background || 'radial-gradient(circle at 15% 20%, #f6e8f3 0%, transparent 45%), radial-gradient(circle at 85% 30%, #e6e9fb 0%, transparent 50%), radial-gradient(circle at 50% 90%, #f3e6f7 0%, transparent 55%), #eee9f6',
  };
  const altPunkte = 'bg-[radial-gradient(rgba(0,0,0,0.12)_1px,transparent_1px)] [background-size:22px_22px]';

  // Kopfzeile wie auf der Website, schlank: Logo links, Erstgespraech rechts.
  // Desktop: haengt am oberen Rand der Leinwand, waechst nicht mit, wandert aber
  // beim Zoomen und Schieben aus dem Bild (Filip, 30.11.2026)
  const kopf = (
    <header ref={kopfRef} className="fixed inset-x-0 top-0 z-30 border-b border-black/10 bg-background" style={{ height: KOPF_H }}>
      <div className="flex h-full items-center justify-between gap-4 px-5 lg:px-10">
        <a href="/" className="font-heading text-lg font-bold tracking-tight">Filip Sudermann</a>
        <a href="/#beratung" className="btn-fill relative z-0 whitespace-nowrap bg-foreground px-5 py-2.5 text-sm font-medium text-white">Kostenloses Erstgespräch</a>
      </div>
    </header>
  );
  // Fusszeile fest am unteren Rand, nur Impressum und Datenschutz mittig
  const fuss = (
    <footer ref={fussRef} className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-background" style={{ height: FUSS_H }}>
      <div className="flex h-full items-center justify-center px-5 text-[13px] font-medium text-[#111]">
        <a href="/impressum" className="hover:underline">Impressum</a>
        <span className="mx-2">·</span>
        <a href="/datenschutz" className="hover:underline">Datenschutz</a>
      </div>
    </footer>
  );
  const board = (
        <main className="flex flex-col gap-12 px-4 py-10 lg:w-max lg:flex-row lg:items-start lg:gap-10 lg:px-[120px] lg:py-[100px]">
          {/* Gelbe und gruene Box gleich hoch */}
          <div className="flex flex-col gap-12 lg:flex-row lg:items-stretch lg:gap-10">
            <Portfolio c={c} neu={neu} />
            <WerIstFilip c={c} neu={neu} />
          </div>
          {/* Bestehende Steady-Community: Vergleich direkt unter dem System */}
          <div className="flex flex-col gap-12 lg:gap-8">
            <BestesSystem c={c} neu={neu} />
            <PlattformVergleich c={c} neu={neu} />
          </div>
          <Funnel c={c} neu={neu} />
          {/* Website-Entwurf und direkt darunter die Road-Map */}
          <div className="flex flex-col gap-12 lg:gap-8">
            {!c.website && <Webseite c={c} neu={neu} />}
            <RoadMap unten={Boolean(c.website)} stil={c.roadmapStil} neu={neu} />
          </div>
        </main>
  );

  // Desktop: Deck als feste Datei unter der Lupe. data-lenis-prevent: kein
  // Smooth-Scrolling der Website, sonst ruckeln Zoomen und Schieben.
  if (desktop) {
    return (
      <div data-lenis-prevent className="relative h-screen overflow-hidden text-[#111]">
        {kopf}
        <Buehne
          ebene={neu ? <Hintergrund geschlecht={geschlecht} fest={false} /> : null}
          stil={neu ? undefined : altStil}
          klasse={neu ? '' : altPunkte}
          leisten={[kopfRef, fussRef]}
        >
          {board}
        </Buehne>
        {fuss}
      </div>
    );
  }

  // Handy: normale Seite, Hintergrund fest, Kopf- und Fusszeile fest
  return (
    <div className="relative isolate min-h-screen text-[#111]" style={neu ? undefined : { ...altStil, backgroundAttachment: 'fixed' }}>
      {neu && <Hintergrund geschlecht={geschlecht} />}
      <div className={neu ? '' : `${altPunkte} [background-attachment:fixed]`} style={{ paddingTop: KOPF_H, paddingBottom: FUSS_H }}>
        {kopf}
        {board}
        {fuss}
      </div>
    </div>
  );
}
