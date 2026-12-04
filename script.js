const STORE = "rhizome-proto-v3";
const S = { answers: {}, cache: {}, user: {}, links: {}, jobs: [], view: "welcome", cat: null, qi: 0, editJob: false, toast: "" };
const app = document.getElementById("app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const hsl = (h, s, l) => `hsl(${Math.round(h) % 360},${s}%,${l}%)`;
const plain = arr => arr.map(t => ({ t, v: t }));


/* ---------- Calculs (règles du document) ---------- */
function scores() {
  const sc = { P1: 0, P2: 0, P3: 0, P4: 0, P5: 0, P6: 0 };
  PERSO.forEach((p, n) => { const v = S.answers["B" + (n + 1)]; if (typeof v === "number") sc[p[0]] += v; });
  return sc;
}

function tone(sc) {
  const t = { "Expert": -sc.P2 - sc.P5, "Pédagogue": -sc.P2 + sc.P5, "Inspirant": sc.P2 + sc.P1, "Direct": sc.P3 - sc.P4 };
  const bonus = sc.P3 >= 0 ? ["Direct", "Inspirant"] : ["Expert", "Pédagogue"];
  const r = Object.entries(t).map(([k, v]) => [k, v + (bonus.includes(k) ? 0.1 : 0)]).sort((a, b) => b[1] - a[1]);
  return { main: r[0][0], second: r[1][0] };
}

function palettes(sc) {
  const hue = sc.P2 >= 3 ? 18 : sc.P2 <= -3 ? 215 : 35;
  const sat = sc.P1 >= 3 ? 72 : sc.P1 <= -3 ? 28 : 48;
  const bgSat = sc.P5 >= 3 ? 55 : 15, bgL = sc.P5 >= 3 ? 92 : 97;
  const mk = h => {
    const acc = sc.P6 >= 3 ? (h + 180) % 360 : sc.P6 <= -3 ? h : (h + 30) % 360;
    return [hsl(h, bgSat, bgL), hsl(h, sat, sc.P3 >= 3 ? 30 : 42), hsl(h, Math.max(sat - 15, 10), 72),
            hsl(acc, sc.P6 >= 3 ? 85 : sat, sc.P6 <= -3 ? 65 : 50), hsl(h, 25, sc.P3 >= 3 ? 10 : 22)];
  };
  return [mk(hue), mk(hue + 25), mk(hue + 335), mk(hue + 180)];
}

const FIXED_PALETTES = [
  ["#F3FFEB", "#DDFD38", "#EBFE89", "#170111", "#170111"],
  ["#FDE1F6", "#FCB3EA", "#FDCCF1", "#DDFD38", "#170111"],
  ["#E5EEED", "#C7DBD9", "#F3FFEB", "#FCB3EA", "#170111"],
  ["#170111", "#3a2433", "#FCB3EA", "#DDFD38", "#F3FFEB"]
];
function fontIndex(sc) {
  const aud = sc.P6 > 0, formal = sc.P5 <= 0;
  return aud ? (formal ? 2 : 3) : (formal ? 0 : 1);
}

function plateformes(a) {
  const invest = a.C8 && a.C8 !== "Gratuit uniquement";
  const crea = a.A4 === "Création et design" || a.A4 === "Culture et médias";
  const codeur = (a.C7 || []).includes("Je sais coder (HTML, CSS, JS)");
  let r;
  if (invest) r = ["Template Framer", "Template Wix"];
  else r = crea ? ["Behance (portfolio gratuit)", "Compte Instagram dédié à ton travail"] : ["LinkedIn : section « En vedette » soignée", "Compte Instagram ou Behance selon ton contenu"];
  if (codeur) r.push("GitHub Pages (gratuit, pour ton code)");
  return r;
}


/* ---------- Visuels des choix (illustrations vectorielles, à remplacer par de vraies images plus tard) ---------- */
const G="#DDFD38", P="#FCB3EA", K="#170111", L="#F3FFEB", GR="#C7DBD9";
const svg = (w, h, inner) => `<svg class="thumb" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${inner}</svg>`;
const THUMBS = {
  D1: [
    svg(160, 100, `<rect width="160" height="100" fill="#F7F7F2"/><rect x="18" y="62" width="60" height="3" fill="${K}"/><rect x="18" y="70" width="38" height="3" fill="${GR}"/><rect x="18" y="22" width="28" height="28" fill="none" stroke="${K}" stroke-width="1.5"/>`),
    svg(160, 100, `<rect width="160" height="100" fill="#F3E3D2"/><path d="M-10 70 Q40 30 90 62 T180 40 V110 H-10Z" fill="#D9A27A"/><circle cx="118" cy="30" r="20" fill="#E9C9A6"/><path d="M20 90 Q35 50 55 90Z" fill="#A9B58A"/>`),
    svg(160, 100, `<rect width="160" height="100" fill="${G}"/><circle cx="50" cy="55" r="34" fill="${P}"/><rect x="90" y="18" width="52" height="52" rx="10" fill="${K}"/><path d="M20 90 L60 90 L40 66Z" fill="${L}"/>`),
    svg(160, 100, `<rect width="160" height="100" fill="${K}"/><rect x="18" y="64" width="56" height="2" fill="${G}"/><rect x="18" y="72" width="34" height="2" fill="#6b4a62"/><circle cx="118" cy="38" r="26" fill="none" stroke="${P}" stroke-width="1.5"/><circle cx="128" cy="38" r="26" fill="none" stroke="${G}" stroke-width="1.5"/>`)
  ],
  D4: [
    svg(160, 48, `<rect width="160" height="48" fill="${GR}"/><rect x="40" y="17" width="80" height="6" rx="3" fill="${K}"/><rect x="58" y="29" width="44" height="4" rx="2" fill="${K}" opacity=".5"/>`),
    svg(160, 48, `<rect width="160" height="48" fill="${P}"/><rect x="0" y="0" width="64" height="48" fill="${K}" opacity=".85"/><circle cx="32" cy="20" r="9" fill="${GR}"/><path d="M14 48 Q32 26 50 48Z" fill="${GR}"/><rect x="78" y="16" width="64" height="6" rx="3" fill="${K}"/><rect x="78" y="28" width="40" height="4" rx="2" fill="${K}" opacity=".5"/>`),
    svg(160, 48, `<rect width="160" height="48" fill="${G}"/><circle cx="20" cy="40" r="22" fill="${P}"/><circle cx="64" cy="10" r="14" fill="${K}"/><circle cx="108" cy="38" r="20" fill="${P}"/><circle cx="148" cy="12" r="16" fill="${GR}"/>`),
    svg(160, 48, `<rect width="160" height="48" fill="#F7F7F2"/><rect x="14" y="21" width="52" height="5" rx="2.5" fill="${K}"/><rect x="14" y="31" width="30" height="3" rx="1.5" fill="${GR}"/>`)
  ],
  D5: [
    svg(100, 100, `<rect width="100" height="100" fill="#E5EEED"/><circle cx="50" cy="38" r="15" fill="${K}"/><path d="M16 100 C16 66 34 56 50 56 C66 56 84 66 84 100Z" fill="${K}"/>`),
    svg(100, 100, `<rect width="100" height="100" fill="#BFD8A8"/><circle cx="20" cy="22" r="18" fill="#9DBF86"/><circle cx="86" cy="30" r="14" fill="#D5E8C0"/><circle cx="50" cy="38" r="15" fill="${K}"/><path d="M16 100 C16 66 34 56 50 56 C66 56 84 66 84 100Z" fill="${K}"/>`),
    svg(100, 100, `<rect width="100" height="100" fill="${P}"/><circle cx="50" cy="38" r="15" fill="${K}"/><path d="M16 100 C16 66 34 56 50 56 C66 56 84 66 84 100Z" fill="${K}"/>`),
    svg(100, 100, `<rect width="100" height="100" fill="${GR}"/><rect x="0" y="72" width="100" height="28" fill="#9fb5b2"/><rect x="58" y="52" width="30" height="20" rx="2" fill="${K}"/><circle cx="36" cy="36" r="13" fill="${K}"/><path d="M8 100 C8 64 22 52 36 52 C50 52 64 64 64 100Z" fill="${K}"/>`)
  ],
  D6: [
    svg(160, 100, `<rect width="160" height="100" fill="#F7F7F2"/><rect x="18" y="22" width="40" height="40" fill="${K}"/><rect x="66" y="22" width="40" height="40" fill="${G}"/><rect x="114" y="22" width="30" height="40" fill="${P}"/><rect x="18" y="72" width="126" height="8" fill="${GR}"/>`),
    svg(160, 100, `<rect width="160" height="100" fill="#F7F7F2"/><rect x="18" y="22" width="40" height="40" rx="14" fill="${K}"/><rect x="66" y="22" width="40" height="40" rx="14" fill="${G}"/><rect x="114" y="22" width="30" height="40" rx="14" fill="${P}"/><rect x="18" y="72" width="126" height="8" rx="4" fill="${GR}"/>`),
    svg(160, 100, `<rect width="160" height="100" fill="#F7F7F2"/><path d="M20 40 Q22 18 46 22 Q66 26 56 54 Q46 68 26 60 Q16 54 20 40Z" fill="${K}"/><path d="M72 30 Q90 14 106 26 Q118 44 100 58 Q80 66 70 48Z" fill="${G}"/><path d="M118 34 Q134 24 144 38 Q148 56 130 62 Q116 60 118 34Z" fill="${P}"/><path d="M18 76 Q80 66 144 78" stroke="${GR}" stroke-width="7" fill="none" stroke-linecap="round"/>`),
    svg(160, 100, `<rect width="160" height="100" fill="#F7F7F2"/><rect x="18" y="22" width="40" height="40" fill="${K}"/><circle cx="86" cy="42" r="20" fill="${G}"/><path d="M114 60 Q112 24 136 26 Q150 40 144 60Z" fill="${P}"/><rect x="18" y="72" width="126" height="8" rx="4" fill="${GR}"/>`)
  ]
};

/* ---------- Questions (chaque catégorie est indépendante) ---------- */
function steps() {
  const a = S.answers, L = [];
  const add = o => L.push(o);

  add({ id: "A1", part: "A", type: "single", q: "Quel est ton objectif principal ?", opts: plain(["Trouver un emploi", "Trouver des clients (freelance)", "Les deux", "Changer de métier"]) });
  add({ id: "A2", part: "A", type: "single", q: "Quelle est ta situation ?", opts: plain(["Étudiant en fin d'études", "Diplômé depuis moins d'un an", "Diplômé depuis 1 à 3 ans", "En reconversion"]) });
  const clients = a.A1 === "Trouver des clients (freelance)";
  add({ id: "A3", part: "A", type: "single", q: "Qui veux-tu convaincre ?",
        opts: plain(clients ? ["Particuliers", "TPE et indépendants", "PME", "Grandes entreprises"] : ["Grandes entreprises", "Startups et PME", "Cabinets et agences", "Je ne sais pas encore"]) });
  add({ id: "A5", part: "A", type: "multi", max: 6, exclusive: ["Aucun"], q: "Quels réseaux utilises-tu déjà ?", hint: "Plusieurs choix possibles", opts: plain(["LinkedIn", "Instagram", "TikTok", "X", "YouTube", "Aucun"]) });
  add({ id: "A6", part: "A", type: "single", q: "Combien de temps peux-tu consacrer à développer ta visibilité ?", hint: "Par semaine", opts: plain(["Moins d'1 h", "1 à 2 h", "3 à 5 h", "Plus de 5 h"]) });
  add({ id: "A7", part: "A", type: "single", q: "Quel format te vient le plus naturellement ?", opts: plain(["Écrire", "Parler face caméra", "Créer des visuels", "Je ne sais pas"]) });

  PERSO.forEach((p, n) => {
    const id = "B" + (n + 1);
    if (!S.cache[id]) S.cache[id] = shuffle([{ t: p[2], v: -2 }, { t: p[3], v: -1 }, { t: p[4], v: 1 }, { t: p[5], v: 2 }]);
    add({ id, part: "B", type: "single", q: p[1], opts: S.cache[id] });
  });

  add({ id: "A4", part: "C", type: "single", q: "Dans quel domaine ?", opts: plain(DOMAINES) });
  const sk = SKILLS[a.A4] || SKILLS["Autre"];
  add({ id: "C1", part: "C", type: "multi", max: sk.length, q: "Tes compétences principales", hint: "Choisis-en autant que tu veux : les 3 premières serviront pour ta bio",
        opts: plain(sk) });
  add({ id: "C2", part: "C", type: "multi", max: 3, q: "Tes 3 qualités humaines", hint: "Choisis jusqu'à 3", opts: plain(QUALITES) });
  add({ id: "C3", part: "C", type: "multi", max: 3, q: "Tes 3 valeurs", hint: "Choisis jusqu'à 3", opts: plain(VALEURS) });
  add({ id: "C4", part: "C", type: "single", q: "On te remercie surtout pour ?", opts: plain(["Ta fiabilité", "Tes idées", "Ton écoute", "Ton énergie"]) });
  add({ id: "C5", part: "C", type: "single", q: "Ton expérience la plus marquante ?", opts: plain(["Stage ou alternance", "Projet d'études", "Projet personnel", "Mission ou job ponctuel"]) });
  add({ id: "C7", part: "C", type: "multi", max: 4, exclusive: ["Je n'ai jamais créé de site"], q: "Quelles compétences numériques as-tu ?", hint: "Plusieurs choix possibles : pour te conseiller une plateforme de site ou de portfolio", opts: plain(["Je n'ai jamais créé de site", "J'utilise des outils simples (Canva, Notion)", "Je sais utiliser un éditeur visuel (Webflow, Wix)", "Je sais coder (HTML, CSS, JS)"]) });
  add({ id: "C8", part: "C", type: "single", q: "Ton budget pour ton site ?", opts: plain(["Gratuit uniquement", "Petit budget (quelques euros par mois)", "Je peux investir"]) });
  add({ id: "C6", part: "C", type: "text", q: "Ton métier ou ton titre visé ?", hint: "Seule réponse libre, une ligne", placeholder: "Ex. : graphiste freelance" });

  const pal = FIXED_PALETTES;
  add({ id: "D1", part: "D", type: "single", grid: true, thumb: true, q: "Quelle ambiance te ressemble ?", opts: plain(["Sobre et minimal", "Chaleureux et organique", "Vibrant et pop", "Premium et sombre"]).map((o, k) => ({ ...o, html: THUMBS.D1[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  if (!S.cache.D2) S.cache.D2 = shuffle([0, 1, 2, 3]);
  add({ id: "D2", part: "D", type: "single", q: "Quelle palette choisis-tu ?",
        opts: S.cache.D2.map(i => ({ t: "", v: i, html: `<div class="sw">${pal[i].map(c => `<span style="background:${c}"></span>`).join("")}</div>` })) });
  if (!S.cache.D3) S.cache.D3 = shuffle([0, 1, 2, 3]);
  add({ id: "D3", part: "D", type: "single", q: "Quelle typographie préfères-tu ?", opts: S.cache.D3.map(i => ({ t: "", v: i, html: `<div style="font-family:${FONT_OPTS[i].css};font-size:22px">Ton nom, ton métier</div><div class="small">${FONT_OPTS[i].t}</div>` })) });
  add({ id: "D4", part: "D", type: "single", grid: true, thumb: true, q: "Quelle bannière ?", opts: plain(["Texte centré", "Photo et texte", "Motif graphique", "Minimaliste"]).map((o, k) => ({ ...o, html: THUMBS.D4[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  add({ id: "D5", part: "D", type: "single", grid: true, thumb: true, q: "Quelle photo de profil ?", opts: plain(["Fond neutre studio", "Extérieur naturel", "Fond coloré", "En situation de travail"]).map((o, k) => ({ ...o, html: THUMBS.D5[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  add({ id: "D6", part: "D", type: "single", grid: true, thumb: true, q: "Quelles formes ?", opts: plain(["Angles droits", "Arrondis", "Organiques", "Mélange"]).map((o, k) => ({ ...o, html: THUMBS.D6[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  return L;
}

/* ---------- Sauvegarde locale (prototype : rien n'est envoyé sur un serveur) ---------- */
function save() { try { localStorage.setItem(STORE, JSON.stringify({ answers: S.answers, user: S.user, links: S.links, jobs: S.jobs, bio: S.bio || "" })); } catch (e) {} }
function load() { try { const d = JSON.parse(localStorage.getItem(STORE) || "null"); if (d) Object.assign(S, { answers: d.answers || {}, user: d.user || {}, links: d.links || {}, jobs: d.jobs || [], bio: d.bio || "" }); } catch (e) {} }

/* ---------- État des questionnaires ---------- */
const isDone = st => { const v = S.answers[st.id]; return st.type === "multi" ? Array.isArray(v) && v.length > 0 : v !== undefined; };
const isLocked = st => (st.lock ? st.lock() : null);
const catSteps = (c, L) => (L || steps()).filter(s => s.part === c);
const catStats = c => { const cs = catSteps(c); return { done: cs.filter(isDone).length, total: cs.length, pending: cs.filter(s => !isDone(s) && isLocked(s)) }; };
const catDone = c => { const t = catStats(c); return t.done === t.total; };

function startCat(c) {
  const cs = catSteps(c);
  let k = cs.findIndex(s => !isDone(s) && !isLocked(s));
  if (k < 0) k = cs.findIndex(s => !isLocked(s));
  go("q", { cat: c, qi: k < 0 ? 0 : k });
}
function stepIn(cs, from, dir) { for (let k = from + dir; k >= 0 && k < cs.length; k += dir) if (!isLocked(cs[k])) return k; return -1; }
function goNext() { const k = stepIn(catSteps(S.cat), S.qi, 1); k < 0 ? go(catDone(S.cat) ? "progress" : "quiz") : go("q", { qi: k }); }
function goPrev() { const k = stepIn(catSteps(S.cat), S.qi, -1); k < 0 ? go("quiz") : go("q", { qi: k }); }

/* ---------- Navigation ---------- */
const TABS = [
  ["home", "Accueil", '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'],
  ["quiz", "Questionnaire", '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><circle cx="12" cy="16.6" r=".6" fill="currentColor"/>'],
  ["card", "Présentation", '<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V8h4"/>'],
  ["account", "Compte", '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>']
];
const ICON = (p, size = 22) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CHEVRON = ICON('<path d="M9 6l6 6-6 6"/>', 20);
const SHARE = ICON('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>', 24);
const PLUS = ICON('<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>', 20);
const INSTA = ICON('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".7" fill="currentColor"/>', 22);
/* Halos flous (positions reprises de la maquette, en px dans l'écran de 393 px) */
const HALOS = {
  home: [["g", -104, -36, 273], ["p", 224, 116, 270]],
  auth: [["p", 135, -83, 376], ["g", -86, -83, 283]],
  signup: [["p", 149, -60, 365], ["g", -88, -130, 302]],
  quiz: [["p", -40, 666, 305]],
  account: [["p", 211, -126, 245]],
  card: [["p", 211, -126, 245], ["g", 325, 1045, 380], ["p", -149, 1631, 245]],
  progress: [["g", -104, -55, 380], ["grey", 69, -55, 481], ["p", -86, 373, 576], ["grey", -261, 224, 372]]
};
const halo = k => `<div class="halo" aria-hidden="true">${HALOS[k].map(([c, x, y, d], i) => `<i class="blob ${c}" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;--d:${i}"></i>`).join("")}</div>`;
const EYE = ICON('<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', 20);
const EYE_OFF = ICON('<path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.7M6.6 7.6C4 9.4 2.5 12 2.5 12S6 18 12 18a9 9 0 0 0 4-.9"/>', 20);
const PEN = ICON('<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/>', 18);
const EXPORT = ICON('<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>', 20);
const LOGO = '<img class="logo" src="assets/logo.svg" alt="Rhizome" width="124" height="25">';

/* Barre d'onglets persistante : elle reste en place entre les écrans, la pastille glisse */
let NAV = null;
function updateNav(show) {
  if (!NAV) {
    NAV = document.createElement("nav"); NAV.className = "tabbar hidden";
    NAV.innerHTML = `<i class="tabpill"></i>` + TABS.map(([v, l, p]) => `<button class="tab" data-tab="${v}">${ICON(p)}<span>${l}</span></button>`).join("");
    document.body.appendChild(NAV);
    NAV.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { if (S.view !== b.dataset.tab) go(b.dataset.tab); });
    NAV.getBoundingClientRect();
  }
  const ti = TAB_IDX[S.view];
  NAV.classList.toggle("hidden", !show);
  if (ti !== undefined) NAV.style.setProperty("--t", ti);
  NAV.querySelectorAll(".tab").forEach((b, k) =>  { const on = k === ti; if (on && !b.classList.contains("on")) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } b.classList.toggle("on", on); });
}

let LEAVING = false;
function go(view, extra) {
  const cur = app.querySelector(".screen");
  if (!cur || LEAVING) { Object.assign(S, { view }, extra || {}); return render(); }
  // Sortie de l'écran courant, puis entrée du suivant
  const back = (view === "q" && S.view === "q") ? (extra && extra.qi < S.qi) : (ORDER[view] < ORDER[S.view]);
  const tab = S.view in TAB_IDX && view in TAB_IDX;
  LEAVING = true;
  if (NAV && view in TAB_IDX) { NAV.style.setProperty("--t", TAB_IDX[view]); NAV.querySelectorAll(".tab").forEach((b, k) => { const on = k === TAB_IDX[view]; if (on && !b.classList.contains("on")) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } b.classList.toggle("on", on); }); }
  cur.classList.add("leaving", tab ? "to-tab" : back ? "to-back" : "to-fwd");
  setTimeout(() => { LEAVING = false; Object.assign(S, { view }, extra || {}); render(); }, 240);
}

/* ---------- Mouvement : sens de transition, cascade, barres, onglets ---------- */
const ORDER = { welcome: 0, login: 1, signup: 1, home: 2, quiz: 3, q: 4, progress: 4.5, card: 5, account: 6, edit: 7 };
const TAB_IDX = { home: 0, quiz: 1, card: 2, account: 3 };
let PREV = { view: null, qi: 0, tab: -1, bars: [] };
function motionBefore() {
  const v = S.view, pv = PREV.view;
  let dir = "fade";
  if (pv && pv !== v) dir = (pv in TAB_IDX && v in TAB_IDX) ? "tab" : (ORDER[v] >= ORDER[pv] ? "fwd" : "back");
  else if (v === "q" && pv === "q") dir = S.qi >= PREV.qi ? "fwd" : "back";
  app.dataset.dir = dir;
  PREV.bars = [...app.querySelectorAll(".bar i, .meter i")].map(e => e.style.width);
}
function motionAfter() {
  const kids = app.querySelectorAll(".screen > *, .qgrid > *, .opts > *, .box.list > *, .actions > *");
  let i = 0; app.querySelectorAll(".screen > *").forEach(el => el.style.setProperty("--i", i++));
  app.querySelectorAll(".qgrid, .opts, .box.list, .actions").forEach(g => [...g.children].forEach((el, k) => el.style.setProperty("--i", k)));
  // Barres : partent de l'ancienne valeur (ou de 0) et glissent vers la nouvelle
  app.querySelectorAll(".bar i, .meter i").forEach((el, k) => {
    const to = el.style.width, from = PREV.view === S.view || S.view === "q" ? (PREV.bars[k] || "0%") : "0%";
    if (from !== to && el.animate) el.animate([{ width: from }, { width: to }], { duration: 900, delay: 180, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
  });
  PREV = { view: S.view, qi: S.qi, bars: [] };
}

function render() {
  motionBefore();
  window.scrollTo(0, 0);
  document.body.dataset.view = S.view;
  const V = { welcome: renderWelcome, login: renderLogin, signup: renderSignup, home: renderHome, quiz: renderQuiz, progress: renderProgress, card: renderCard, account: renderAccount, edit: renderEdit };
  if (S.view === "q") return renderQuestion(steps());
  (V[S.view] || renderHome)();
  motionAfter();
  if (S.toast) { const t = document.createElement("div"); t.className = "toast"; t.textContent = S.toast; app.appendChild(t); S.toast = ""; setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, 2400); }
}
const shell = (inner, withNav = true) => { app.innerHTML = `<div class="screen ${withNav ? "has-nav" : ""}">${inner}</div>`; updateNav(withNav); };
const fullName = () => [S.user.prenom, S.user.nom].filter(Boolean).join(" ") || "Ton nom";
const initials = () => ((S.user.prenom || "").charAt(0) + (S.user.nom || "").charAt(0)).toUpperCase();
const avatar = (size = "lg") => `<div class="avatar ${size}">${initials() ? `<span>${esc(initials())}</span>` : ICON('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>', size === "lg" ? 64 : 24)}</div>`;
function age(d) { if (!d) return null; const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return isNaN(a) ? null : a; }
const frDate = d => { if (!d) return ""; const [y, m, j] = d.split("-"); return `${j}/${m}/${y}`; };

/* ---------- Bienvenue, connexion, inscription ---------- */
function renderWelcome() {
  shell(`
    <div class="welcome">
      ${LOGO}
      <h1 class="welcome-title">Développe ton Personal Branding</h1>
      <div class="actions">
        <button class="btn" id="login">Se connecter</button>
        <button class="btn secondary" id="signup">S'inscrire</button>
      </div>
    </div>`, false);
  document.getElementById("login").onclick = () => go("login");
  document.getElementById("signup").onclick = () => go("signup");
}

const field = (id, label, type = "text", val = "", extra = "") =>
  `<label class="field"><span class="sr">${label}</span><input id="${id}" type="${type}" placeholder="${label}" value="${esc(val || "")}" ${extra}></label>`;

function renderLogin() {
  shell(`${halo("auth")}
    <div class="auth">
      <button class="back" id="back" aria-label="Retour">${ICON('<path d="M15 5l-7 7 7 7"/>')}</button>
      ${LOGO}
      <form id="f" class="fields" novalidate>
        ${field("email", "Adresse mail", "email", S.user.email, 'autocomplete="email" required')}
        ${field("pwd", "Mot de passe", "password", "", 'autocomplete="current-password" required')}
        <p class="err" id="err" role="alert"></p>
        <button class="btn" type="submit">Se connecter</button>
      </form>
      <button class="link" id="toSignup">Pas encore de compte ? S'inscrire</button>
    </div>`, false);
  document.getElementById("back").onclick = () => go("welcome");
  document.getElementById("toSignup").onclick = () => go("signup");
  document.getElementById("f").onsubmit = e => {
    e.preventDefault();
    const em = document.getElementById("email").value.trim(), pw = document.getElementById("pwd").value;
    if (!em || !pw) { document.getElementById("err").textContent = "Renseigne ton adresse mail et ton mot de passe."; return; }
    if (!S.user.email) S.user.email = em;
    save(); go("home");
  };
}

function renderSignup() {
  shell(`${halo("signup")}
    <div class="auth">
      <button class="back" id="back" aria-label="Retour">${ICON('<path d="M15 5l-7 7 7 7"/>')}</button>
      ${LOGO}
      <form id="f" class="fields" novalidate>
        ${field("nom", "Nom", "text", S.user.nom, 'autocomplete="family-name"')}
        ${field("prenom", "Prénom", "text", S.user.prenom, 'autocomplete="given-name"')}
        <label class="field"><span class="lbl">Date de naissance</span><input id="naissance" type="date" value="${esc(S.user.naissance || "")}"></label>
        ${field("email", "Adresse mail", "email", S.user.email, 'autocomplete="email"')}
        ${field("pwd", "Mot de passe", "password", "", 'autocomplete="new-password"')}
        ${field("pwd2", "Confirmer le mot de passe", "password", "", 'autocomplete="new-password"')}
        <p class="err" id="err" role="alert"></p>
        <button class="btn" type="submit">S'inscrire</button>
      </form>
    </div>`, false);
  document.getElementById("back").onclick = () => go("welcome");
  document.getElementById("f").onsubmit = e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim(), err = document.getElementById("err");
    if (!v("nom") || !v("prenom") || !v("email") || !v("pwd")) { err.textContent = "Remplis ton nom, ton prénom, ton adresse mail et un mot de passe."; return; }
    if (v("pwd") !== v("pwd2")) { err.textContent = "Les deux mots de passe ne sont pas identiques."; return; }
    Object.assign(S.user, { nom: v("nom"), prenom: v("prenom"), naissance: v("naissance"), email: v("email") });
    save(); go("home", { toast: "Compte créé, bienvenue !" });
  };
}

/* ---------- Blocs de la marque (accueil et carte) ---------- */
function brand() {
  const a = S.answers, sc = scores(), t = tone(sc);
  const skills = (a.C1 || []).slice(0, 3), quals = (a.C2 || []).map(q => q.toLowerCase());
  return { a, sc, t, skills, quals, metier: a.C6 || S.user.metier || "" };
}
const empty = (txt, cat) => `<p class="empty">${txt}</p><button class="btn small" data-start="${cat}">Faire « ${esc(PARTS[cat])} »</button>`;

function profileBlock() {
  const { sc } = brand();
  const ok = catDone("B");
  return `<section class="box"><h2>Profil</h2>${ok ? Object.entries(AXES).map(([k, [l, r]]) => `
    <div class="axis"><div class="lbl"><span>${l}</span><span>${r}</span></div>
    <div class="track"><span class="dot" style="left:${((sc[k] + 8) / 16) * 100}%"></span></div></div>`).join("")
    : empty("Ton profil apparaît quand le questionnaire Personnalité est terminé.", "B")}</section>`;
}
function toneBlock() {
  const { t } = brand();
  const [def, ex] = TONES[t.main].split(" Exemple : ");
  return `<section class="box"><h2>Ton de communication</h2>${catDone("B") ? `
    <p class="strong">${t.main}</p><p>${esc(def)}</p><p class="quote">${esc(ex || "")}</p><p class="muted">Nuance : ${t.second}</p>`
    : empty("Ton ton se calcule à partir de ta personnalité.", "B")}</section>`;
}
function positionBlock() {
  const { a, skills, quals, metier } = brand();
  const ok = catDone("A") && catDone("C");
  const clients = a.A1 === "Trouver des clients (freelance)" || a.A1 === "Les deux";
  const cible = a.A3 && a.A3 !== "Je ne sais pas encore" ? a.A3.toLowerCase() : null;
  return `<section class="box"><h2>Positionnement</h2>${ok ? `
    <p>${esc(metier || "Ton métier")}.</p>
    <p>${clients ? `J'aide ${esc(cible || "mes clients")} grâce à` : "J'ai des compétences en"} <b>${esc(skills.join(", "))}</b>.</p>
    ${quals.length ? `<p><b>Mes atouts :</b> ${esc(quals.join(", "))}.</p>` : ""}
    <button class="btn secondary small" id="copyPos">Copier</button>`
    : empty("Ton positionnement se construit avec Cadrage et Compétences et valeurs.", catDone("A") ? "C" : "A")}</section>`;
}
function portfolioBlock() {
  const recos = catDone("A") && catDone("C") ? plateformes(S.answers) : null;
  return `<section class="box"><h2>Portfolio</h2>
    <div class="row"><span class="k">URL site :</span><input class="mini" data-link="site" type="url" placeholder="https://mon_portfolio" value="${esc(S.links.site || "")}"></div>
    <div class="row"><span class="k">Réseaux sociaux :</span><span class="ic">${INSTA}</span><input class="mini" data-link="insta" placeholder="mon_compte_instagram" value="${esc(S.links.insta || "")}"></div>
    <div class="row"><span class="k">PDF :</span><label class="link file">${esc(S.links.pdf || "Importer")}<input type="file" accept="application/pdf" data-file="pdf" hidden></label></div>
    ${recos ? `<p class="muted hint">Plateformes conseillées : ${recos.map(esc).join(", ")}.</p>` : ""}</section>`;
}
function cvBlock() {
  return `<section class="box"><h2>CV</h2>
    <div class="row"><span class="k">URL site :</span><input class="mini" data-link="cv" type="url" placeholder="https://mon_CV" value="${esc(S.links.cv || "")}"></div>
    <div class="row"><span class="k">PDF :</span><label class="link file">${esc(S.links.cvpdf || "Importer")}<input type="file" accept="application/pdf" data-file="cvpdf" hidden></label></div></section>`;
}
function bindBlocks() {
  app.querySelectorAll("[data-start]").forEach(b => b.onclick = () => startCat(b.dataset.start));
  app.querySelectorAll("[data-link]").forEach(i => i.onchange = () => { S.links[i.dataset.link] = i.value.trim(); save(); });
  app.querySelectorAll("[data-file]").forEach(i => i.onchange = () => { if (i.files[0]) { S.links[i.dataset.file] = i.files[0].name; save(); render(); } });
  const cp = document.getElementById("copyPos");
  if (cp) cp.onclick = () => { const t = cp.closest(".box").querySelectorAll("p"); const txt = [...t].map(p => p.textContent).join(" "); try { navigator.clipboard.writeText(txt); cp.textContent = "Copié"; } catch (e) {} };
}

/* ---------- Accueil ---------- */
const allDone = () => Object.keys(PARTS).every(catDone);
function progressBox() {
  const { pct, next } = completion();
  return `<section class="box"><div class="box-head"><h2 class="sm">Profil complété</h2><b>${pct} %</b></div>
    <div class="meter"><i style="width:${pct}%"></i></div><p class="muted">${esc(next)}</p></section>`;
}
function renderHome() {
  const doList = ["Garder un thème de couleur et de typo cohérent sur chaque plateforme et support.", "Montrer ton processus créatif.", "Faire vivre ton réseau en répondant aux commentaires et aux messages.", "Partager du vécu et des retours d'expérience."];
  const dontList = ["Copier le ton ou les formats des autres.", "Chercher la viralité à tout prix.", "Poster de manière irrégulière et disparaître sans raison pendant plusieurs semaines.", "Jouer un personnage déconnecté du réel."];
  const tips = (cls, icon, list) => `<section class="box tips ${cls}"><span class="badge">${ICON(icon, 26)}</span><ul>${list.map(t => `<li>${t}</li>`).join("")}</ul></section>`;
  shell(`${halo("home")}
    <div class="top-logo">${LOGO}</div>
    <h1 class="home-title">Bonjour${S.user.prenom ? " " + esc(S.user.prenom) : ""},</h1>
    <p class="home-lead">apprends à créer ton Personal Branding.</p>
    <button class="btn" id="startq">${allDone() ? "Revoir mes questionnaires" : "Je réponds au questionnaire"}</button>
    ${progressBox()}
    <h2 class="home-sub">Quelques conseils pour développer ton Personal Branding</h2>
    ${tips("do", '<path d="M6 12.5l4 4 8-9"/>', doList)}
    ${tips("dont", '<path d="M7 7l10 10M17 7L7 17"/>', dontList)}
    ${allDone() ? `<section class="box done-box"><h2>${S.bio ? "Ta biographie est prête !" : "Ton profil est complet !"}</h2><button class="btn secondary inline" id="genbio">${S.bio ? "Voir ma présentation" : "Générer ma biographie"}</button></section>` : ""}`);
  document.getElementById("startq").onclick = () => go("quiz");
  const g = document.getElementById("genbio"); if (g) g.onclick = genBio;
  bindBlocks();
}

/* ---------- Page de progression (fin d'un questionnaire) ---------- */
function quizPct() {
  const all = steps(), done = all.filter(isDone).length;
  return Math.round(done / all.length * 100);
}
function renderProgress() {
  const pct = completion().pct, full = allDone();
  shell(`${halo("progress")}
    <div class="prog">
      <h1 class="prog-title">${full ? "Ton profil est complet à" : "Ton profil a été complété à"}</h1>
      <p class="prog-num" data-to="${pct}">${pct}%</p>
      <div class="meter big"><i style="width:${pct}%"></i></div>
      <p class="prog-txt">${full ? "Tu peux maintenant générer ta biographie et découvrir ta présentation dans l'onglet Présentation." : "Continue à répondre aux questionnaires pour terminer ton profil et générer ta biographie !"}</p>
    </div>
    <button class="btn" id="nextp">${full ? "Générer ma biographie" : "Suivant"}</button>`);
  document.getElementById("nextp").onclick = full ? genBio : () => go("quiz");
  // Le chiffre compte jusqu'au pourcentage
  const n = app.querySelector(".prog-num"), t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0 - 250) / 1100); const e = 1 - Math.pow(1 - Math.max(0, k), 3); n.textContent = Math.round(pct * e) + "%"; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/* Biographie générée à partir des réponses (sans IA : gabarit) */
function makeBio() {
  const { a, t, skills, quals, metier } = brand();
  const vals = (a.C3 || []).map(v => v.toLowerCase());
  const lead = { Expert: "j'apporte une expertise précise", "Pédagogue": "j'aime expliquer et transmettre", Inspirant: "je cherche à donner envie et à ouvrir des pistes", Direct: "je vais droit au but" }[t.main] || "je m'investis pleinement";
  const goal = a.A1 === "Trouver des clients (freelance)" ? "J'accompagne mes clients" : a.A1 === "Les deux" ? "J'accompagne entreprises et clients" : "Je mets mon énergie au service d'une équipe";
  return `${metier ? metier.charAt(0).toUpperCase() + metier.slice(1) : "Jeune diplômé"}, ${lead}. ${skills.length ? `Mes compétences principales : ${skills.join(", ").toLowerCase()}. ` : ""}${quals.length ? `On me décrit comme ${quals.join(", ")}. ` : ""}${vals.length ? `Ce qui compte pour moi : ${vals.join(", ")}. ` : ""}${goal} avec ${a.A6 === "Moins d'1 heure" ? "régularité" : "constance et curiosité"}.`;
}
function genBio() { if (!S.bio) { S.bio = makeBio(); save(); } go("card", { toast: "Ta biographie est prête" }); }

/* ---------- Questionnaires ---------- */
function renderQuiz() {
  const cards = Object.keys(PARTS).map(c => {
    const { done, total } = catStats(c), pct = Math.round((done / total) * 100);
    const label = PARTS[c].replace(" et ", "<br>&amp;&nbsp;");
    return `<button class="qcard" data-start="${c}" style="--p:${Math.max(pct, 8)}%" aria-label="${esc(PARTS[c])}, ${done} sur ${total} questions">
      <span class="qname">${label}</span><span class="qcount">${done}/${total}</span></button>`;
  }).join("");
  shell(`${halo("quiz")}
    <div class="top-logo">${LOGO}</div>
    <h1 class="title underline">Questionnaires</h1>
    <p class="muted">Fais-les dans l'ordre que tu veux. La couleur monte à mesure que tu avances.</p>
    <div class="qgrid">${cards}</div>`);
  bindBlocks();
}

/* ---------- Carte de marque ---------- */
function identityBlock() {
  const ag = age(S.user.naissance), m = S.answers.C6 || S.user.metier;
  return `<section class="box id"><div class="box-head"><h2 class="lg">${esc(fullName())}</h2><button class="icon-btn" data-go="edit" aria-label="Modifier mes informations">${PEN}</button></div>
    ${ag != null ? `<p class="strong">${ag} ans</p>` : ""}${m ? `<p class="strong">${esc(m)}</p>` : ""}
    ${S.user.region ? `<p class="strong">Zone de recherche : ${esc(S.user.region)}</p>` : `<button class="link" data-go="edit">Ajouter ta zone de recherche</button>`}</section>`;
}
function bioBlock() {
  const txt = S.bio || "";
  if (S.editBio) return `<section class="box"><h2>Biographie</h2><textarea id="biotxt" rows="6">${esc(txt || makeBio())}</textarea>
    <div class="row-btns"><button class="btn small" id="biosave">Enregistrer</button><button class="link" id="biocancel">Annuler</button></div></section>`;
  return `<section class="box bio"><div class="box-head"><h2>Biographie</h2><button class="icon-btn" id="bioedit" aria-label="Modifier ma biographie">${PEN}</button></div>
    ${txt ? `<p class="clamp ${S.bioOpen ? "open" : ""}">${esc(txt)}</p><button class="link" id="biomore">${S.bioOpen ? "Voir moins" : "Voir plus"}</button>`
      : allDone() ? `<p class="empty">Ton profil est complet : génère ta biographie.</p><button class="btn small" id="biogen">Générer ma biographie</button>`
      : `<p class="empty">Ta biographie se génère quand les 4 questionnaires sont terminés.</p>`}</section>`;
}
/* Œil : masque un bloc de la présentation exportée */
const hid = () => (S.links._hidden = S.links._hidden || {});
function eyed(html, key) {
  const off = hid()[key];
  const btn = `<button class="icon-btn eye" data-eye="${key}" aria-pressed="${!off}" aria-label="${off ? "Afficher" : "Masquer"} ce bloc">${off ? EYE_OFF : EYE}</button>`;
  html = html.replace('<section class="box', `<section class="box${off ? " off" : ""}`);
  if (html.includes('class="box-head"')) return html.replace(/(<div class="box-head">[\s\S]*?)(<\/div>)/, `$1${btn}$2`);
  return html.replace(/<h2>(.*?)<\/h2>/, `<div class="box-head"><h2>$1</h2>${btn}</div>`);
}
function visualBlock() {
  if (!catDone("D")) return `<section class="box"><h2>Identité visuelle</h2>${empty("Ta palette et ta typo apparaissent avec Goûts visuels.", "D")}</section>`;
  const sc = scores(), p = FIXED_PALETTES[S.answers.D2 != null ? S.answers.D2 : 0];
  const f = FONT_OPTS[S.answers.D3 != null ? S.answers.D3 : fontIndex(sc)];
  return `<section class="box"><h2>Identité visuelle</h2>
    <div class="sw big">${p.map(c => `<span style="background:${c}"></span>`).join("")}</div>
    <p class="muted">Fond, principale, secondaire, accent, texte</p>
    <p style="font-family:${f.css};font-size:24px;margin:14px 0 4px">${esc(fullName())}</p>
    <p class="muted">Titres : ${esc(f.names)}. Texte : Inter ou Open Sans.</p></section>`;
}
function jobsBlock() {
  const list = S.jobs.map((j, i) => `<div class="job"><p class="strong">${esc(j.poste)}</p><p>${esc(j.ent)}${j.type ? " – " + esc(j.type) : ""}</p><p class="muted">${esc(j.dates || "")}</p><button class="link danger" data-deljob="${i}">Retirer</button></div>`).join("");
  const form = S.editJob ? `<form id="jobf" class="fields tight">
      ${field("jposte", "Nom du poste")}${field("jent", "Entreprise ou école")}${field("jtype", "Type de contrat (stage, CDI…)")}${field("jdates", "Dates (ex. sept. 2024 – juin 2025)")}
      <button class="btn small" type="submit">Ajouter</button><button class="link" type="button" id="jcancel">Annuler</button></form>` : "";
  return `<section class="box"><div class="box-head"><h2>Parcours professionnel</h2><button class="icon-btn" id="addJob" aria-label="Ajouter une expérience">${PLUS}</button></div>
    ${list || (S.editJob ? "" : `<p class="empty">Ajoute tes stages, alternances et emplois.</p>`)}${form}</section>`;
}
function shareText() { const { t, metier } = brand(); return `${fullName()}${metier ? " – " + metier : ""}. Ton : ${t.main}.${S.links.site ? " " + S.links.site : ""}`; }
async function share() {
  const txt = shareText();
  try { if (navigator.share) { await navigator.share({ title: "Ma présentation", text: txt }); return; } await navigator.clipboard.writeText(txt); S.toast = "Résumé de ta présentation copié"; render(); }
  catch (e) {}
}
function renderCard() {
  shell(`${halo("card")}
    <div class="hero">${avatar()}</div>
    <button class="btn" id="pdf">Exporter ma présentation en PDF ${EXPORT}</button>
    ${identityBlock()}${bioBlock()}${eyed(profileBlock(), "profil")}${eyed(toneBlock(), "ton")}${eyed(positionBlock(), "pos")}${eyed(portfolioBlock(), "portfolio")}${eyed(jobsBlock(), "jobs")}${eyed(cvBlock(), "cv")}`);
  bindBlocks();
  document.getElementById("pdf").onclick = () => window.print();
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  app.querySelectorAll("[data-eye]").forEach(b => b.onclick = () => { const k = b.dataset.eye; hid()[k] = !hid()[k]; save(); app.dataset.dir = "none"; renderCard(); });
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on("bioedit", () => { S.editBio = true; render(); });
  on("biomore", () => { S.bioOpen = !S.bioOpen; app.dataset.dir = "none"; renderCard(); });
  on("biogen", () => { S.bio = makeBio(); save(); render(); });
  on("biocancel", () => { S.editBio = false; render(); });
  on("biosave", () => { S.bio = document.getElementById("biotxt").value.trim(); S.editBio = false; save(); render(); });
  document.getElementById("addJob").onclick = () => { S.editJob = true; render(); };
  const jf = document.getElementById("jobf");
  if (jf) {
    document.getElementById("jcancel").onclick = () => { S.editJob = false; render(); };
    jf.onsubmit = e => { e.preventDefault(); const v = id => document.getElementById(id).value.trim();
      if (!v("jposte")) return; S.jobs.push({ poste: v("jposte"), ent: v("jent"), type: v("jtype"), dates: v("jdates") }); S.editJob = false; save(); render(); };
  }
  app.querySelectorAll("[data-deljob]").forEach(b => b.onclick = () => { S.jobs.splice(+b.dataset.deljob, 1); save(); render(); });
}

/* ---------- Compte ---------- */
function completion() {
  // 0 % à la création du compte : 80 % pour les questionnaires (à la question près), 20 % pour les compléments
  const pct = Math.round(quizPct() * 0.8 + (S.user.region ? 6 : 0) + (S.links.site || S.links.insta ? 7 : 0) + (S.jobs.length ? 7 : 0));
  const next = !catDone("C") ? "Termine « Compétences et valeurs » pour finaliser ta présentation." : !catDone("B") ? "Termine « Personnalité » pour obtenir ton ton." : !catDone("D") ? "Termine « Goûts visuels » pour ta palette." : !S.jobs.length ? "Ajoute ton parcours professionnel sur ta présentation." : !S.user.region ? "Ajoute ta région dans ton profil." : !(S.links.site || S.links.insta) ? "Ajoute ton site ou ton Instagram dans ton portfolio." : "Ta présentation est complète.";
  return { pct, next };
}
function renderAccount() {
  const { pct, next } = completion();
  const row = (label, act, val = "") => `<button class="lrow" data-act="${act}"><span>${label}</span>${val ? `<em class="lval">${val}</em>` : ""}${CHEVRON}</button>`;
  shell(`
    ${halo("account")}<div class="hero"><div class="av-wrap">${avatar()}<span class="av-badge" aria-hidden="true">${ICON('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l4.5-4.5 4 4 2.5-2.5L20 18"/>', 20)}</span></div><h1 class="name">${esc(fullName())}</h1><p>${esc(S.answers.C6 || S.user.metier || "Ajoute ton métier")}</p>
      <button class="btn secondary inline" id="edit">Modifier le profil</button></div>
    <section class="box"><div class="box-head"><h2 class="sm">Profil complété</h2><b>${pct} %</b></div>
      <div class="meter"><i style="width:${pct}%"></i></div><p class="muted">${esc(next)}</p></section>
    <section class="box tint"><div class="cardrow"><div class="mini-card">${avatar("sm")}</div>
      <div><p class="strong">Ma présentation</p><p class="muted">Aperçu, partage, QR code</p></div>
      <button class="btn small" id="share">Partager</button></div></section>
    <h2 class="title sm">Ma marque</h2>
    <section class="box list">${row("Bio et présentation", "card")}${row("Valeurs et ton", "C")}${row("Mes compétences", "C")}${row("Liens : réseaux sociaux, site web", "card")}${row("Documents : CV, visuels", "card")}</section>
    <h2 class="title sm">Paramètres</h2>
    <section class="box list">${row("Notifications", "soon", "Push, e-mails")}${row("Langue", "soon", "Français")}${row("Apparence", "soon", "Clair")}</section>
    <h2 class="title sm">Confidentialité et sécurité</h2>
    <section class="box list">${row("Visibilité du profil", "soon", "Sur lien uniquement")}${row("Mes données (export)", "export")}${row("Authentification à deux facteurs", "soon")}${row("Mot de passe", "soon")}</section>
    <h2 class="title sm">Aide</h2>
    <section class="box list">${row("FAQ et contact", "soon")}${row("Mentions légales et confidentialité", "soon")}${row("À propos", "soon", "v1.0")}</section>
    <button class="btn acc-out" id="logout">Se déconnecter</button>
    <button class="link" id="del">Supprimer mon compte</button>`);
  document.getElementById("edit").onclick = () => go("edit");
  document.getElementById("share").onclick = share;
  document.getElementById("logout").onclick = () => go("welcome");
  const del = document.getElementById("del");
  del.onclick = () => {
    if (!del.dataset.armed) { del.dataset.armed = 1; del.textContent = "Confirmer : tout effacer définitivement"; return; }
    localStorage.removeItem("rhizome-proto-v3"); location.reload();
  };
  app.querySelectorAll("[data-act]").forEach(b => b.onclick = () => {
    const a = b.dataset.act;
    if (PARTS[a]) return startCat(a);
    if (a === "soon") { S.toast = "Bientôt disponible"; return render(); }
    if (a === "export") {
      const url = URL.createObjectURL(new Blob([JSON.stringify({ user: S.user, answers: S.answers, links: S.links, jobs: S.jobs }, null, 2)], { type: "application/json" }));
      const l = document.createElement("a"); l.href = url; l.download = "rhizome-mes-donnees.json"; l.click(); URL.revokeObjectURL(url); return;
    }
    go(a);
  });
}

function renderEdit() {
  shell(`
    <div class="auth">
      <button class="back" id="back" aria-label="Retour">${ICON('<path d="M15 5l-7 7 7 7"/>')}</button>
      <h1 class="title">Modifier le profil</h1>
      <form id="f" class="fields" novalidate>
        ${field("prenom", "Prénom", "text", S.user.prenom)}${field("nom", "Nom", "text", S.user.nom)}
        <label class="field"><span class="lbl">Date de naissance</span><input id="naissance" type="date" value="${esc(S.user.naissance || "")}"></label>
        ${field("region", "Région", "text", S.user.region)}${field("metier", "Métier ou titre visé", "text", S.answers.C6 || S.user.metier)}${field("email", "Adresse mail", "email", S.user.email)}
        <button class="btn" type="submit">Enregistrer</button>
      </form>
    </div>`, false);
  document.getElementById("back").onclick = () => go("account");
  document.getElementById("f").onsubmit = e => {
    e.preventDefault(); const v = id => document.getElementById(id).value.trim();
    Object.assign(S.user, { prenom: v("prenom"), nom: v("nom"), naissance: v("naissance"), region: v("region"), email: v("email"), metier: v("metier") });
    if (v("metier")) S.answers.C6 = v("metier");
    save(); go("account", { toast: "Profil enregistré" });
  };
}

function renderQuestion(L) {
  const cs = catSteps(S.cat, L), idx = S.qi, st = cs[idx];
  if (!st || isLocked(st)) return go("quiz");
  const cur = S.answers[st.id];
  const vis = cs.filter(s => !isLocked(s)), pos = vis.indexOf(st) + 1;
  const { done, total } = catStats(S.cat), pct = Math.round((done / total) * 100);

  let body = "";
  if (st.type === "text") {
    body = `<input type="text" id="free" maxlength="60" placeholder="${esc(st.placeholder)}" value="${esc(cur || "")}">
            <button class="btn" id="next">Continuer</button>
            <button class="btn ghost" id="skip">Passer</button>`;
  } else {
    body = `<div class="opts ${st.grid ? "grid" : ""}">` + st.opts.map((o, k) => {
      const sel = st.type === "multi" ? (cur || []).includes(o.v) : cur === o.v;
      return `<button class="opt ${sel ? "sel" : ""}" data-k="${k}">${o.html || esc(o.t)}</button>`;
    }).join("") + `</div>`;
    if (st.type === "multi") body += `<p class="small" style="margin-top:12px">${(cur || []).length}${st.max < st.opts.length ? "/" + st.max : ""} sélectionné(s)</p><button class="btn" id="next" ${(cur || []).length ? "" : "disabled"}>Continuer</button>`;
  }

  app.innerHTML = `
    <div class="top"><button class="back" id="back" aria-label="Retour"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="bar"><i style="width:${pct}%"></i></div></div>
    <span class="tag">${esc(PARTS[st.part])} · ${pos}/${vis.length}</span>
    <h2>${esc(st.q)}</h2>
    ${st.hint ? `<p class="small">${esc(st.hint)}</p>` : ""}
    ${body}
    <button class="link" id="home">Retour aux questionnaires</button>`;

  document.getElementById("back").onclick = goPrev;
  document.getElementById("home").onclick = () => go("quiz");

  app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const o = st.opts[+b.dataset.k];
    if (st.type === "multi") {
      let arr = S.answers[st.id] || [];
      const ex = st.exclusive || [];
      if (arr.includes(o.v)) arr = arr.filter(x => x !== o.v);
      else if (arr.length < st.max || ex.includes(o.v)) arr = ex.includes(o.v) ? [o.v] : arr.filter(x => !ex.includes(x)).concat(o.v);
      S.answers[st.id] = arr;
      if (st.id === "A4") delete S.answers.C1;
      save(); app.dataset.dir = "none"; renderQuestion(steps());
    } else {
      const changed = S.answers[st.id] !== o.v;
      S.answers[st.id] = o.v;
      if (changed && st.id === "A1") delete S.answers.A3;
      if (changed && st.id === "A4") delete S.answers.C1;
      
      save();
      app.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b));
      b.classList.add("pop"); app.querySelector(".opts").classList.add("picked");
      setTimeout(() => { if (S.view === "q" && S.cat === st.part && S.qi === idx) goNext(); }, 380);
    }
  });
  const next = document.getElementById("next");
  if (next) next.onclick = () => { if (st.type === "text") S.answers[st.id] = document.getElementById("free").value.trim(); save(); goNext(); };
  const skip = document.getElementById("skip");
  if (skip) skip.onclick = () => { S.answers[st.id] = ""; save(); goNext(); };
}


load();
if (S.user.email) S.view = "home";
render();
