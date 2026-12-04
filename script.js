const STORE = "pb-proto-v2";
const S = { answers: {}, cache: {}, view: "welcome", cat: null, qi: 0, confirmReset: false };
const app = document.getElementById("app");

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const hsl = (h, s, l) => `hsl(${Math.round(h) % 360},${s}%,${l}%)`;
const plain = arr => arr.map(t => ({ t, v: t }));

function save() { try { localStorage.setItem(STORE, JSON.stringify({ answers: S.answers })); } catch (e) {} }
function load() { try { const d = JSON.parse(localStorage.getItem(STORE) || "null"); if (d && d.answers) S.answers = d.answers; } catch (e) {} }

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
  add({ id: "A4", part: "A", type: "single", q: "Dans quel domaine ?", opts: plain(DOMAINES) });
  add({ id: "A5", part: "A", type: "multi", max: 6, exclusive: ["Aucun"], q: "Quels réseaux utilises-tu déjà ?", hint: "Plusieurs choix possibles", opts: plain(["LinkedIn", "Instagram", "TikTok", "X", "YouTube", "Aucun"]) });
  add({ id: "A6", part: "A", type: "single", q: "Combien de temps peux-tu consacrer à développer ta visibilité ?", hint: "Par semaine", opts: plain(["Moins d'1 h", "1 à 2 h", "3 à 5 h", "Plus de 5 h"]) });
  add({ id: "A7", part: "A", type: "single", q: "Quel format te vient le plus naturellement ?", opts: plain(["Écrire", "Parler face caméra", "Créer des visuels", "Je ne sais pas"]) });

  PERSO.forEach((p, n) => {
    const id = "B" + (n + 1);
    if (!S.cache[id]) S.cache[id] = shuffle([{ t: p[2], v: -2 }, { t: p[3], v: -1 }, { t: p[4], v: 1 }, { t: p[5], v: 2 }]);
    add({ id, part: "B", type: "single", q: p[1], opts: S.cache[id] });
  });

  const sk = SKILLS[a.A4] || SKILLS["Autre"];
  add({ id: "C1", part: "C", type: "multi", max: sk.length, q: "Tes compétences principales", hint: "Choisis-en autant que tu veux : les 3 premières serviront pour ta bio",
        lock: () => (a.A4 === undefined ? "Réponds d'abord au domaine dans « Cadrage »" : null),
        opts: plain(sk) });
  add({ id: "C2", part: "C", type: "multi", max: 3, q: "Tes 3 qualités humaines", hint: "Choisis jusqu'à 3", opts: plain(QUALITES) });
  add({ id: "C3", part: "C", type: "multi", max: 3, q: "Tes 3 valeurs", hint: "Choisis jusqu'à 3", opts: plain(VALEURS) });
  add({ id: "C4", part: "C", type: "single", q: "On te remercie surtout pour ?", opts: plain(["Ta fiabilité", "Tes idées", "Ton écoute", "Ton énergie"]) });
  add({ id: "C5", part: "C", type: "single", q: "Ton expérience la plus marquante ?", opts: plain(["Stage ou alternance", "Projet d'études", "Projet personnel", "Mission ou job ponctuel"]) });
  add({ id: "C7", part: "C", type: "multi", max: 4, exclusive: ["Je n'ai jamais créé de site"], q: "Quelles compétences numériques as-tu ?", hint: "Plusieurs choix possibles : pour te conseiller une plateforme de site ou de portfolio", opts: plain(["Je n'ai jamais créé de site", "J'utilise des outils simples (Canva, Notion)", "Je sais utiliser un éditeur visuel (Webflow, Wix)", "Je sais coder (HTML, CSS, JS)"]) });
  add({ id: "C8", part: "C", type: "single", q: "Ton budget pour ton site ?", opts: plain(["Gratuit uniquement", "Petit budget (quelques euros par mois)", "Je peux investir"]) });
  add({ id: "C6", part: "C", type: "text", q: "Ton métier ou ton titre visé ?", hint: "Seule réponse libre, une ligne", placeholder: "Ex. : graphiste freelance" });

  const sc = scores(), pal = palettes(sc);
  add({ id: "D1", part: "D", type: "single", grid: true, thumb: true, q: "Quelle ambiance te ressemble ?", opts: plain(["Sobre et minimal", "Chaleureux et organique", "Vibrant et pop", "Premium et sombre"]).map((o, k) => ({ ...o, html: THUMBS.D1[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  if (!S.cache.D2) S.cache.D2 = shuffle([0, 1, 2, 3]);
  add({ id: "D2", part: "D", type: "single", q: "Quelle palette choisis-tu ?",
        lock: () => (PERSO.every((_, n) => a["B" + (n + 1)] !== undefined) ? null : "Termine d'abord « Personnalité »"),
        opts: S.cache.D2.map(i => ({ t: "", v: i, html: `<div class="sw">${pal[i].map(c => `<span style="background:${c}"></span>`).join("")}</div>` })) });
  if (!S.cache.D3) S.cache.D3 = shuffle([0, 1, 2, 3]);
  add({ id: "D3", part: "D", type: "single", q: "Quelle typographie préfères-tu ?", opts: S.cache.D3.map(i => ({ t: "", v: i, html: `<div style="font-family:${FONT_OPTS[i].css};font-size:22px">Ton nom, ton métier</div><div class="small">${FONT_OPTS[i].t}</div>` })) });
  add({ id: "D4", part: "D", type: "single", grid: true, thumb: true, q: "Quelle bannière ?", opts: plain(["Texte centré", "Photo et texte", "Motif graphique", "Minimaliste"]).map((o, k) => ({ ...o, html: THUMBS.D4[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  add({ id: "D5", part: "D", type: "single", grid: true, thumb: true, q: "Quelle photo de profil ?", opts: plain(["Fond neutre studio", "Extérieur naturel", "Fond coloré", "En situation de travail"]).map((o, k) => ({ ...o, html: THUMBS.D5[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  add({ id: "D6", part: "D", type: "single", grid: true, thumb: true, q: "Quelles formes ?", opts: plain(["Angles droits", "Arrondis", "Organiques", "Mélange"]).map((o, k) => ({ ...o, html: THUMBS.D6[k] + `<span class="cap">${esc(o.t)}</span>` })) });
  return L;
}

/* ---------- Accueil par catégories, puis questions à la suite dans chaque catégorie ---------- */
const isDone = st => { const v = S.answers[st.id]; return st.type === "multi" ? Array.isArray(v) && v.length > 0 : v !== undefined; };
const isLocked = st => (st.lock ? st.lock() : null);
const catSteps = (c, L) => (L || steps()).filter(s => s.part === c);
const catStats = c => { const cs = catSteps(c); return { done: cs.filter(isDone).length, total: cs.length, pending: cs.filter(s => !isDone(s) && isLocked(s)) }; };
const incompleteCats = () => Object.keys(PARTS).filter(c => { const t = catStats(c); return t.done < t.total; });

function go(view, extra) { Object.assign(S, { view }, extra || {}); render(); }
function render() {
  window.scrollTo(0, 0);
  document.body.dataset.view = S.view;
  document.body.dataset.cat = S.view === "q" ? S.cat : "";
  if (S.view === "welcome") return renderWelcome();
  if (S.view === "q") return renderQuestion(steps());
  if (S.view === "result") return incompleteCats().length ? renderHome() : renderResult();
  renderHome();
}

function startCat(c) {
  const cs = catSteps(c);
  let k = cs.findIndex(s => !isDone(s) && !isLocked(s));
  if (k < 0) k = cs.findIndex(s => !isLocked(s));
  go("q", { cat: c, qi: k < 0 ? 0 : k });
}
function stepIn(cs, from, dir) { for (let k = from + dir; k >= 0 && k < cs.length; k += dir) if (!isLocked(cs[k])) return k; return -1; }
function goNext() { const k = stepIn(catSteps(S.cat), S.qi, 1); k < 0 ? go("home") : go("q", { qi: k }); }
function goPrev() { const k = stepIn(catSteps(S.cat), S.qi, -1); k < 0 ? go("home") : go("q", { qi: k }); }

function renderWelcome() {
  app.innerHTML = `
    <div class="welcome">
      <img class="logo" src="assets/logo.svg" alt="Rhizome" width="124" height="25">
      <h1 class="welcome-title">Développe ton Personal Branding</h1>
      <div class="welcome-actions">
        <button class="btn" id="login">Se connecter</button>
        <button class="btn ghost" id="signup">S'inscrire</button>
      </div>
    </div>`;
  document.getElementById("login").onclick = () => go("home");
  document.getElementById("signup").onclick = () => go("home");
}

function renderHome() {
  S.view = "home";
  const cards = Object.keys(PARTS).map(c => {
    const { done, total, pending } = catStats(c), pct = Math.round((done / total) * 100);
    const status = done === 0 ? "Non commencé" : done === total ? "Terminé" : "En cours";
    const action = done === 0 ? "Commencer" : done === total ? "Revoir" : "Continuer";
    return `<button class="cat" data-c="${c}">
      <div class="cat-top"><span class="cat-name">${esc(PARTS[c])}</span><span class="tag ${done === total ? "ok" : ""}">${status}</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="small">${done}/${total} questions</div>
      ${pending.length ? `<div class="small pending">1 question se débloque quand « ${pending[0].id === "C1" ? PARTS.A : PARTS.B} » est terminé</div>` : ""}</button>`;
  }).join("");
  const rest = incompleteCats().length;
  app.innerHTML = `
    <h1>Ton kit de <em>personal branding</em></h1>
    <p>Commence par la catégorie de ton choix. Ton kit se débloque quand les 4 sont terminées.</p>
    <div class="cats">${cards}</div>
    <button class="btn" id="kit" ${rest ? "disabled" : ""}>${rest ? `Voir mon kit (encore ${rest} catégorie${rest > 1 ? "s" : ""})` : "Voir mon kit de marque"}</button>
    <button class="link" id="reset">${S.confirmReset ? "Confirmer : tout effacer" : "Tout effacer"}</button>`;
  app.querySelectorAll(".cat").forEach(b => b.onclick = () => { S.confirmReset = false; startCat(b.dataset.c); });
  document.getElementById("kit").onclick = () => go("result");
  document.getElementById("reset").onclick = () => {
    if (!S.confirmReset) { S.confirmReset = true; return renderHome(); }
    S.answers = {}; S.cache = {}; S.confirmReset = false; save(); renderHome();
  };
}

function renderQuestion(L) {
  const cs = catSteps(S.cat, L), idx = S.qi, st = cs[idx];
  if (!st || isLocked(st)) return go("home");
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
    <button class="link" id="home">Retour à l'accueil</button>`;

  document.getElementById("back").onclick = goPrev;
  document.getElementById("home").onclick = () => go("home");

  app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const o = st.opts[+b.dataset.k];
    if (st.type === "multi") {
      let arr = S.answers[st.id] || [];
      const ex = st.exclusive || [];
      if (arr.includes(o.v)) arr = arr.filter(x => x !== o.v);
      else if (arr.length < st.max || ex.includes(o.v)) arr = ex.includes(o.v) ? [o.v] : arr.filter(x => !ex.includes(x)).concat(o.v);
      S.answers[st.id] = arr;
      if (st.id === "A4") delete S.answers.C1;
      save(); renderQuestion(steps());
    } else {
      const changed = S.answers[st.id] !== o.v;
      S.answers[st.id] = o.v;
      if (changed && st.id === "A1") delete S.answers.A3;
      if (changed && st.id === "A4") delete S.answers.C1;
      if (changed && st.id[0] === "B") delete S.answers.D2;
      save();
      setTimeout(() => { if (S.view === "q" && S.cat === st.part && S.qi === idx) goNext(); }, 160);
    }
  });
  const next = document.getElementById("next");
  if (next) next.onclick = () => { if (st.type === "text") S.answers[st.id] = document.getElementById("free").value.trim(); save(); goNext(); };
  const skip = document.getElementById("skip");
  if (skip) skip.onclick = () => { S.answers[st.id] = ""; save(); goNext(); };
}

/* ---------- Résultat ---------- */
function renderResult() {
  const a = S.answers, sc = scores(), t = tone(sc), pal = palettes(sc);
  const pIdx = a.D2 != null ? a.D2 : 0, p = pal[pIdx];
  const fIdx = a.D3 != null ? a.D3 : fontIndex(sc), f = FONT_OPTS[fIdx];
  const skills = (a.C1 || []).slice(0, 3);
  const metier = a.C6 || "[ton métier]";
  const clients = a.A1 === "Trouver des clients (freelance)" || a.A1 === "Les deux";
  const cible = a.A3 && a.A3 !== "Je ne sais pas encore" ? a.A3.toLowerCase() : "[ta cible]";
  const comp = skills.length ? skills.join(", ") : "[tes compétences]";
  const quals = (a.C2 || []).map(q => q.toLowerCase()).join(", ");

  const positionnement = clients
    ? `${metier}. J'aide ${cible} grâce à ${comp}.${quals ? " Mes atouts : " + quals + "." : ""}`
    : `${metier} en recherche d'opportunités (${cible}). Mes compétences : ${comp}.${quals ? " Mes atouts : " + quals + "." : ""}`;
  const titreLI = `${metier}${skills.length ? " | " + skills.join(" · ") : ""}`;

  const rythme = { "Moins d'1 h": "1 post toutes les 2 semaines", "1 à 2 h": "1 post par semaine", "3 à 5 h": "2 posts par semaine", "Plus de 5 h": "3 posts par semaine + temps d'échange" }[a.A6] || "1 post par semaine";
  const reseaux = new Set(["LinkedIn"]);
  if (["Création et design", "Culture et médias"].includes(a.A4) || a.A3 === "Particuliers") reseaux.add("Instagram");
  if (a.A7 === "Parler face caméra") { reseaux.add("TikTok"); reseaux.add("YouTube"); }
  const format = { "Écrire": "Posts texte et carrousels", "Parler face caméra": "Courtes vidéos", "Créer des visuels": "Visuels et carrousels", "Je ne sais pas": "Alterner texte et visuels pour tester" }[a.A7];

  const axes = Object.entries(AXES).map(([k, [l, r]]) => `
    <div class="axis"><div class="lbl"><span>${l}</span><span>${r}</span></div>
    <div class="track"><span class="dot" style="left:${((sc[k] + 8) / 16) * 100}%"></span></div></div>`).join("");

  app.innerHTML = `
    <div class="top"><button class="back" id="back" aria-label="Retour"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
        <h1>Ton kit <em>de marque</em></h1>

    <div class="card"><h3>Ton profil</h3>${axes}</div>

    <div class="card"><h3>Ton de communication</h3>
      <p class="big">${t.main}</p><p>${TONES[t.main]}</p>
      <p class="small">Nuance : ${t.second}</p></div>

    <div class="card"><h3>Palette</h3>
      <div class="sw" style="height:48px">${p.map(c => `<span style="background:${c}"></span>`).join("")}</div>
      <p class="small" style="margin-top:8px">Fond · principale · secondaire · accent · texte</p></div>

    <div class="card"><h3>Typographie</h3>
      <div style="font-family:${f.css};font-size:26px;margin-bottom:6px">Ton nom, ton métier</div>
      <p class="small">Titres : ${f.names}. Texte : Inter ou Open Sans.</p></div>

    <div class="card"><h3>Positionnement (brouillon)</h3><p id="pos">${esc(positionnement)}</p>
      <button class="btn ghost" data-copy="pos">Copier</button></div>

    <div class="card"><h3>Titre LinkedIn</h3><p id="tit">${esc(titreLI)}</p>
      <button class="btn ghost" data-copy="tit">Copier</button></div>

    <div class="card"><h3>Contenu</h3>
      <div class="kit-line"><b>Thèmes</b> : ${esc((a.C1 || []).slice(0, 3).join(", ") || "à définir")}</div>
      <div class="kit-line"><b>Rythme</b> : ${rythme}</div>
      <div class="kit-line"><b>Format</b> : ${format}</div>
      <div class="kit-line"><b>Réseaux</b> : ${[...reseaux].join(", ")}</div></div>

    <div class="card"><h3>Plateforme pour ton portfolio</h3>
      ${plateformes(a).map(x => `<div class="kit-line">${esc(x)}</div>`).join("")}
      <p class="small" style="margin-top:8px">Selon ton budget, ton domaine et ton niveau.</p></div>

    <div class="card"><h3>Étape suivante</h3>
      <p class="small">Maquette : modèles de bannière, conseils photo, mise en relation avec un graphiste partenaire.</p>
      <button class="btn ghost" disabled>Voir les graphistes (bientôt)</button></div>

    <button class="btn" id="home">Retour à l'accueil</button>`;

  document.getElementById("back").onclick = () => go("home");
  document.getElementById("home").onclick = () => go("home");
  app.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => {
    const txt = document.getElementById(b.dataset.copy).textContent;
    try { navigator.clipboard.writeText(txt); b.textContent = "Copié"; } catch (e) { b.textContent = "Copie impossible"; }
  });
}

load();
render();
