const STORE = "pb-proto-v2";
const S = { answers: {}, cache: {}, view: "home", cat: null, qid: null, flow: "one", confirmReset: false };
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

/* ---------- Questions (chaque catégorie est indépendante) ---------- */
function steps() {
  const a = S.answers, L = [];
  const add = o => L.push(o);

  add({ id: "A1", part: "A", type: "single", q: "Quel est ton objectif principal ?", opts: plain(["Trouver un emploi", "Trouver des clients (freelance)", "Les deux", "Changer de métier"]) });
  add({ id: "A2", part: "A", type: "single", q: "Quelle est ta situation ?", opts: plain(["Étudiant en fin d'études", "Diplômé depuis moins d'un an", "Diplômé depuis 1 à 3 ans", "En reconversion"]) });
  const clients = a.A1 === "Trouver des clients (freelance)";
  add({ id: "A3", part: "A", type: "single", q: "Qui veux-tu convaincre ?",
        lock: () => (a.A1 === undefined ? "Réponds d'abord à A1 (objectif principal)" : null),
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
        lock: () => (a.A4 === undefined ? "Réponds d'abord à A4 (domaine) dans Cadrage" : null),
        opts: plain(sk) });
  add({ id: "C2", part: "C", type: "multi", max: 3, q: "Tes 3 qualités humaines", hint: "Choisis jusqu'à 3", opts: plain(QUALITES) });
  add({ id: "C3", part: "C", type: "multi", max: 3, q: "Tes 3 valeurs", hint: "Choisis jusqu'à 3", opts: plain(VALEURS) });
  add({ id: "C4", part: "C", type: "single", q: "On te remercie surtout pour ?", opts: plain(["Ta fiabilité", "Tes idées", "Ton écoute", "Ton énergie"]) });
  add({ id: "C5", part: "C", type: "single", q: "Ton expérience la plus marquante ?", opts: plain(["Stage ou alternance", "Projet d'études", "Projet personnel", "Mission ou job ponctuel"]) });
  add({ id: "C7", part: "C", type: "multi", max: 4, exclusive: ["Je n'ai jamais créé de site"], q: "Quelles compétences numériques as-tu ?", hint: "Plusieurs choix possibles : pour te conseiller une plateforme de site ou de portfolio", opts: plain(["Je n'ai jamais créé de site", "J'utilise des outils simples (Canva, Notion)", "Je sais utiliser un éditeur visuel (Webflow, Wix)", "Je sais coder (HTML, CSS, JS)"]) });
  add({ id: "C8", part: "C", type: "single", q: "Ton budget pour ton site ?", opts: plain(["Gratuit uniquement", "Petit budget (quelques euros par mois)", "Je peux investir"]) });
  add({ id: "C6", part: "C", type: "text", q: "Ton métier ou ton titre visé ?", hint: "Seule réponse libre, une ligne", placeholder: "Ex. : graphiste freelance" });

  const sc = scores(), pal = palettes(sc);
  add({ id: "D1", part: "D", type: "single", grid: true, thumb: true, q: "Quelle ambiance te ressemble ?", opts: plain(["Sobre et minimal", "Chaleureux et organique", "Vibrant et pop", "Premium et sombre"]) });
  if (!S.cache.D2) S.cache.D2 = shuffle([0, 1, 2, 3]);
  add({ id: "D2", part: "D", type: "single", q: "Quelle palette choisis-tu ?",
        lock: () => (PERSO.every((_, n) => a["B" + (n + 1)] !== undefined) ? null : "Termine d'abord la catégorie Personnalité"),
        opts: S.cache.D2.map(i => ({ t: "", v: i, html: `<div class="sw">${pal[i].map(c => `<span style="background:${c}"></span>`).join("")}</div>` })) });
  if (!S.cache.D3) S.cache.D3 = shuffle([0, 1, 2, 3]);
  add({ id: "D3", part: "D", type: "single", q: "Quelle typographie préfères-tu ?", opts: S.cache.D3.map(i => ({ t: "", v: i, html: `<div style="font-family:${FONT_OPTS[i].css};font-size:22px">Ton nom, ton métier</div><div class="small">${FONT_OPTS[i].t}</div>` })) });
  add({ id: "D4", part: "D", type: "single", grid: true, thumb: true, q: "Quelle bannière ?", opts: plain(["Texte centré", "Photo et texte", "Motif graphique", "Minimaliste"]) });
  add({ id: "D5", part: "D", type: "single", grid: true, thumb: true, q: "Quelle photo de profil ?", opts: plain(["Fond neutre studio", "Extérieur naturel", "Fond coloré", "En situation de travail"]) });
  add({ id: "D6", part: "D", type: "single", grid: true, thumb: true, q: "Quelles formes ?", opts: plain(["Angles droits", "Arrondis", "Organiques", "Mélange"]) });
  return L;
}

/* ---------- Aides ---------- */
const isDone = st => { const v = S.answers[st.id]; return st.type === "multi" ? Array.isArray(v) && v.length > 0 : v !== undefined; };
const isLocked = st => (st.lock ? st.lock() : null);
const catSteps = (c, L) => (L || steps()).filter(s => s.part === c);
const catStats = c => { const cs = catSteps(c); return { done: cs.filter(isDone).length, total: cs.length }; };
const incompleteCats = () => Object.keys(PARTS).filter(c => { const s = catStats(c); return s.done < s.total; });

function nextUnanswered(cat, afterId) {
  const L = catSteps(cat), idx = afterId ? L.findIndex(s => s.id === afterId) : -1;
  const order = L.slice(idx + 1).concat(L.slice(0, idx + 1));
  return order.find(s => !isDone(s) && !isLocked(s));
}

function go(view, extra) { Object.assign(S, { view }, extra || {}); render(); }
function render() {
  window.scrollTo(0, 0);
  if (S.view === "cat") return renderCat();
  if (S.view === "q") return renderQuestion();
  if (S.view === "result") return incompleteCats().length ? renderHome() : renderResult();
  return renderHome();
}

/* ---------- Accueil : choix de la catégorie ---------- */
function renderHome() {
  S.view = "home";
  const cards = Object.keys(PARTS).map(c => {
    const { done, total } = catStats(c), pct = Math.round((done / total) * 100);
    const status = done === 0 ? "Non commencé" : done === total ? "Terminé" : "En cours";
    return `<button class="cat" data-c="${c}">
      <div class="cat-top"><b>${c} · ${esc(PARTS[c])}</b><span class="tag ${done === total ? "ok" : ""}">${status}</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="small">${done}/${total} questions</div></button>`;
  }).join("");
  const rest = incompleteCats().length;
  app.innerHTML = `
    <h1>Ton kit de personal branding</h1>
    <p>Réponds aux 4 catégories dans l'ordre que tu veux. Tes réponses sont gardées sur cet appareil. Le kit se débloque quand les 4 sont terminées.</p>
    <div class="cats">${cards}</div>
    <button class="btn" id="kit" ${rest ? "disabled" : ""}>${rest ? `Voir mon kit (encore ${rest} catégorie${rest > 1 ? "s" : ""})` : "Voir mon kit de marque"}</button>
    <button class="btn ghost" id="reset">${S.confirmReset ? "Confirmer : tout effacer" : "Tout effacer"}</button>`;
  app.querySelectorAll(".cat").forEach(b => b.onclick = () => { S.confirmReset = false; go("cat", { cat: b.dataset.c }); });
  document.getElementById("kit").onclick = () => go("result");
  document.getElementById("reset").onclick = () => {
    if (!S.confirmReset) { S.confirmReset = true; return renderHome(); }
    S.answers = {}; S.cache = {}; S.confirmReset = false; save(); renderHome();
  };
}

/* ---------- Catégorie : liste des questions ---------- */
function renderCat() {
  const L = catSteps(S.cat), { done, total } = catStats(S.cat), pct = Math.round((done / total) * 100);
  const rows = L.map(st => {
    const lock = isLocked(st), ok = isDone(st);
    return `<button class="rowq ${ok ? "done" : ""} ${lock ? "locked" : ""}" data-id="${st.id}" ${lock ? "disabled" : ""}>
      <span class="num">${st.id}</span>
      <span class="qt">${esc(st.q)}${lock ? `<span class="small block">${esc(lock)}</span>` : ""}</span>
      <span class="state">${ok ? "✓" : ""}</span></button>`;
  }).join("");
  const nxt = nextUnanswered(S.cat);
  app.innerHTML = `
    <div class="top"><button class="back" id="back">←</button><div class="bar"><i style="width:${pct}%"></i></div></div>
    <span class="tag">${S.cat} · ${esc(PARTS[S.cat])}</span>
    <h2>${done}/${total} questions répondues</h2>
    <p class="small">Choisis une question, dans l'ordre que tu veux.</p>
    <div class="list">${rows}</div>
    ${nxt ? `<button class="btn" id="next">${done ? "Continuer" : "Commencer"}</button>` : `<button class="btn" id="home">Catégorie terminée : retour à l'accueil</button>`}`;
  document.getElementById("back").onclick = () => go("home");
  app.querySelectorAll(".rowq").forEach(b => b.onclick = () => go("q", { qid: b.dataset.id, flow: "one" }));
  const n = document.getElementById("next"); if (n) n.onclick = () => go("q", { qid: nxt.id, flow: "seq" });
  const h = document.getElementById("home"); if (h) h.onclick = () => go("home");
}

/* ---------- Question ---------- */
function afterAnswer(st) {
  if (S.flow === "seq") {
    const nxt = nextUnanswered(st.part, st.id);
    if (nxt) return go("q", { qid: nxt.id });
  }
  go("cat", { cat: st.part });
}

function renderQuestion() {
  const L = steps(), st = L.find(s => s.id === S.qid);
  if (!st || isLocked(st)) return go("cat", { cat: S.cat || "A" });
  S.cat = st.part;
  const cs = catSteps(st.part, L), pos = cs.findIndex(s => s.id === st.id) + 1;
  const { done, total } = catStats(st.part), pct = Math.round((done / total) * 100);
  const cur = S.answers[st.id];

  let body = "";
  if (st.type === "text") {
    body = `<input type="text" id="free" maxlength="60" placeholder="${esc(st.placeholder)}" value="${esc(cur || "")}">
            <button class="btn" id="next">Valider</button>
            <button class="btn ghost" id="skip">Passer</button>`;
  } else {
    body = `<div class="opts ${st.grid ? "grid" : ""}">` + st.opts.map((o, k) => {
      const sel = st.type === "multi" ? (cur || []).includes(o.v) : cur === o.v;
      return `<button class="opt ${sel ? "sel" : ""}" data-k="${k}">${st.thumb ? '<div class="ph"></div>' : ""}${o.html || esc(o.t)}</button>`;
    }).join("") + `</div>`;
    if (st.type === "multi") body += `<p class="small" style="margin-top:12px">${(cur || []).length}${st.max < st.opts.length ? "/" + st.max : ""} sélectionné(s)</p><button class="btn" id="next" ${(cur || []).length ? "" : "disabled"}>Valider</button>`;
  }

  app.innerHTML = `
    <div class="top"><button class="back" id="back">←</button><div class="bar"><i style="width:${pct}%"></i></div></div>
    <span class="tag">${esc(PARTS[st.part])} · ${st.id} (${pos}/${cs.length})</span>
    <h2>${esc(st.q)}</h2>
    ${st.hint ? `<p class="small">${esc(st.hint)}</p>` : ""}
    ${body}`;

  document.getElementById("back").onclick = () => go("cat", { cat: st.part });

  app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const o = st.opts[+b.dataset.k];
    if (st.type === "multi") {
      let arr = S.answers[st.id] || [];
      if (arr.includes(o.v)) arr = arr.filter(x => x !== o.v);
      else if (arr.length < st.max || (st.exclusive || []).includes(o.v)) arr = (st.exclusive || []).includes(o.v) ? [o.v] : arr.filter(x => !(st.exclusive || []).includes(x)).concat(o.v);
      S.answers[st.id] = arr;
      if (st.id === "A4") delete S.answers.C1;
      save(); renderQuestion();
    } else {
      const changed = S.answers[st.id] !== o.v;
      S.answers[st.id] = o.v;
      if (changed && st.id === "A1") delete S.answers.A3;
      if (changed && st.id === "A4") delete S.answers.C1;
      if (changed && st.id[0] === "B") delete S.answers.D2;
      save();
      setTimeout(() => afterAnswer(st), 160);
    }
  });
  const next = document.getElementById("next");
  if (next) next.onclick = () => { if (st.type === "text") S.answers[st.id] = document.getElementById("free").value.trim(); save(); afterAnswer(st); };
  const skip = document.getElementById("skip");
  if (skip) skip.onclick = () => { S.answers[st.id] = ""; save(); afterAnswer(st); };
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
    <div class="top"><button class="back" id="back">←</button></div>
    <span class="tag">Résultat</span>
    <h1>Ton kit de marque</h1>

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
