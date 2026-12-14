import { initCommon, S, onAuthChange, onLang, applyLang, mk, safeUrl, imgOk, ytId, watch, toast, avatar, authError } from "./common.js";
import { t, getLang, genreLabel } from "./i18n.js";
import { configured, signInGoogle } from "./firebase.js";
import { getGame, getShots, fetchGameFile, countDownload, listComments, addComment, deleteComment, editComment, setLike, setHeart, notify, deleteGame } from "./data.js";
import { openEditor } from "./admin.js";
import { summary, panel, resetRatingViews } from "./rating.js";

const id = new URLSearchParams(location.search).get("g") || "";
const root = document.getElementById("root");
let editFor = null, editDraft = "";
let game = null, shots = [], comments = [], status = configured ? "loading" : "cfg", draft = "";
const pick = (g, a, b) => (getLang() === "ar" ? (g[a] || g[b]) : (g[b] || g[a])) || "";

const fmtSize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
function countOnce(g) {
  if (!S.user || g._dl) return; g._dl = 1;   // signed-in accounts only; the server also allows one count per account
  countDownload(g.id, S.user.uid).then((n) => { if (n) { g.downloads = n; document.querySelectorAll(".dls").forEach((e) => { e.textContent = "⬇ " + n; }); } }).catch((e) => console.error(e));
}
function shareRow(g) {
  const url = location.origin + location.pathname + "?g=" + encodeURIComponent(id), txt = g.name + " | Kilnader";
  const r = mk("div", "share"), b = (label, fn) => { const x = mk("button", "btn sm", label); x.type = "button"; x.onclick = fn; r.append(x); };
  const open = (u) => () => window.open(u, "_blank", "noopener");
  if (navigator.share) b(t("share"), () => navigator.share({ title: txt, url }).catch(() => {}));
  b(t("copyLink"), async () => { try { await navigator.clipboard.writeText(url); toast(t("copied")); } catch (e) { prompt("", url); } });
  b("WhatsApp", open("https://wa.me/?text=" + encodeURIComponent(txt + " " + url)));
  b("X", open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(txt) + "&url=" + encodeURIComponent(url)));
  return r;
}
function downloadBtn(g, direct) {
  const w = mk("div", "dlw"), b = direct ? mk("a", "btn main") : mk("button", "btn main"), p = mk("div", "dlp"), tr = mk("span", "tr"), bar = mk("i"), pc = mk("b", null, "0%"), sz = mk("small");
  const idle = t("dl") + (!g.sizeText && g.file && g.file.size ? " (" + fmtSize(g.file.size) + ")" : ""); b.textContent = idle;
  if (direct) { b.href = g.dlUrl; b.rel = "noopener"; } else b.type = "button";
  tr.append(bar); p.append(tr, pc, sz); p.hidden = true; w.append(b); if (g.sizeText) w.append(mk("span", "dsz", g.sizeText)); w.append(p);
  let shown = 0, target = 0, raf = 0;
  const draw = () => { shown += (target - shown) * .15; if (target - shown < .4) shown = target; bar.style.width = shown + "%"; pc.textContent = Math.round(shown) + "%"; if (shown < target) raf = requestAnimationFrame(draw); };
  const set = (v) => { target = v; cancelAnimationFrame(raf); draw(); };
  const start = () => { shown = 0; set(0); sz.textContent = ""; p.classList.remove("done"); p.hidden = false; };
  const end = () => { p.classList.add("done"); sz.textContent = t("dlDone"); setTimeout(() => { p.hidden = true; }, 5000); };
  if (direct) { b.addEventListener("click", () => { start(); set(100); end(); countOnce(g); }); return w; }   // the browser handles the real transfer
  b.onclick = async () => {
    if (b.disabled) return;
    b.disabled = true; b.textContent = t("dling"); start();
    try {
      const blob = await fetchGameFile(g, (v) => { set(v * 100); if (g.file.size) sz.textContent = fmtSize(v * g.file.size) + " / " + fmtSize(g.file.size); });
      set(100);
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = g.file.name || (g.name + ".zip");
      document.body.append(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
      end(); countOnce(g);
    } catch (e) { console.error(e); p.hidden = true; toast(t("dlErr") + ((e && e.message) || "?")); }
    b.disabled = false; b.textContent = idle;
  };
  return w;
}

function setTag(sel, make, attr, val) {
  let e = document.head.querySelector(sel);
  if (!e) { e = make(); document.head.append(e); }
  e.setAttribute(attr, val);
}
function seo() {
  const g = game, d = (pick(g, "textAr", "textEn") || g.textEn || g.textAr || "Indie game by Kilnader").slice(0, 200);
  const url = location.origin + location.pathname + "?g=" + encodeURIComponent(id);
  document.title = g.name + " | Kilnader";
  const meta = (k, v, n) => setTag(`meta[${k}="${n}"]`, () => { const m = document.createElement("meta"); m.setAttribute(k, n); return m; }, "content", v);
  meta("name", d, "description"); meta("property", g.name + " | Kilnader", "og:title"); meta("property", d, "og:description"); meta("property", url, "og:url");
  setTag('link[rel="canonical"]', () => { const l = document.createElement("link"); l.rel = "canonical"; return l; }, "href", url);
  let ld = document.getElementById("ld");
  if (!ld) { ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "ld"; document.head.append(ld); }
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "VideoGame", name: g.name, url, description: d,
    genre: genreLabel(g.genre) || undefined, gamePlatform: g.plat || [], author: { "@type": "Person", name: "Kilnader" } }).replace(/</g, "\\u003c");
}

function section(titleKey) { const s = mk("div", "blk rv"); s.style.padding = "30px 0"; s.append(mk("h2", "rv", t(titleKey))); s.firstChild.style.marginBottom = "26px"; return s; }
function note(m) { root.append(mk("div", "empty", m)); const a = mk("a", "crumb", t("back")); a.href = "index.html#games"; a.style.marginTop = "20px"; root.append(a); }

function lightbox(i) {
  let idx = i;
  const ov = mk("div", "lb"), img = document.createElement("img");
  const btn = (c, txt) => { const b = mk("button", c, txt); b.type = "button"; b.setAttribute("aria-label", t("close")); return b; };
  const x = btn("x", "✕"), pv = btn("pv", "‹"), nx = btn("nx", "›");
  const show = () => { img.src = shots[idx].data; pv.hidden = nx.hidden = shots.length < 2; };
  const go = (n) => { idx = (idx + n + shots.length) % shots.length; show(); };
  const close = () => { document.removeEventListener("keydown", key); ov.remove(); };
  const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); };
  x.onclick = close; pv.onclick = () => go(-1); nx.onclick = () => go(1);
  ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  document.addEventListener("keydown", key);
  ov.append(img, x, pv, nx); document.body.append(ov); show();
}

let replyFor = null, replyDraft = "";
const likeSet = (c) => new Set(Array.isArray(c.likedBy) ? c.likedBy : []);
const errMsg = (e) => (e && e.code === "permission-denied" ? "permission denied" : ((e && e.message) || "?"));

function pushNote(type, target, nid, snippet) {
  if (!S.user || !target || !target.uid || target.uid === S.user.uid) return;
  notify(target.uid, nid, {
    type, actorUid: S.user.uid, actorName: S.user.displayName || "", actorPhoto: S.user.photoURL || "",
    gameId: id, gameName: (game && game.name ? game.name : "").slice(0, 100), commentId: target.id, snippet: (snippet || "").slice(0, 120)
  }).catch(() => {});
}
async function submitComment(text, parentId, btn, idle, target) {
  text = text.trim(); if (!text) return false;
  if (!S.user.displayName) { toast(t("eNoName")); return false; }
  btn.disabled = true; btn.textContent = t("posting");
  try { const ref = await addComment(id, S.user, text, parentId, S.admin); if (target) pushNote("reply", target, "reply_" + ref.id, text); await loadComments(); return true; }
  catch (e) { console.error(e); toast(t("eComment") + errMsg(e)); btn.disabled = false; btn.textContent = idle; return false; }
}
async function onLike(c) {
  if (!S.user) { toast(t("needAct")); return; }
  const before = likeSet(c), had = before.has(S.user.uid);
  c.likedBy = had ? [...before].filter((u) => u !== S.user.uid) : [...before, S.user.uid];
  renderComments();
  try { await setLike(id, c.id, S.user.uid, !had); if (!had) pushNote("like", c, "like_" + c.id + "_" + S.user.uid, c.text); }
  catch (e) { console.error(e); c.likedBy = [...before]; renderComments(); toast(t("eSave") + errMsg(e)); }
}
async function onHeart(c) {
  const prev = !!c.adminHeart; c.adminHeart = !prev; renderComments();
  try { await setHeart(id, c.id, !prev); if (!prev) pushNote("heart", c, "heart_" + c.id, c.text); }
  catch (e) { console.error(e); c.adminHeart = prev; renderComments(); toast(t("eSave") + errMsg(e)); }
}
function actBtn(cls, txt, title) { const b = mk("button", "act" + (cls ? " " + cls : ""), txt); b.type = "button"; if (title) b.title = title; return b; }

function commentNode(c, top, kids) {
  const isReply = !!c.parentId;
  const row = mk("div", (isReply ? "cm rp" : "cm") + (c.dev || (S.admin && S.user && S.user.uid === c.uid) ? " dev" : "")), body = mk("div", "b"); row.id = "c-" + c.id;
  const when = c.createdAt && c.createdAt.toDate ? c.createdAt.toDate().toLocaleString(getLang() === "ar" ? "ar-EG" : "en-US", { dateStyle: "medium", timeStyle: "short", hour12: true }) : "";
  const head = mk("div"); head.append(mk("span", "n", c.name || "?"));
  if (c.dev || (S.admin && S.user && S.user.uid === c.uid)) head.append(mk("span", "dvb", t("devB")));
  head.append(mk("span", "d", when)); if (c.edited) head.append(mk("span", "d", t("edited")));
  if (editFor === c.id) {
    const f = mk("div", "rform"), ta = document.createElement("textarea");
    ta.maxLength = 500; ta.value = editDraft; ta.dir = "auto"; ta.oninput = () => { editDraft = ta.value; };
    const r = mk("div", "row"), cc = mk("button", "btn sm", t("cCancel")), sv = mk("button", "btn main sm", t("save"));
    cc.type = sv.type = "button";
    cc.onclick = () => { editFor = null; renderComments(); };
    sv.onclick = async () => {
      const v = ta.value.trim(); if (!v) return; sv.disabled = true;
      try { await editComment(id, c.id, v); c.text = v; c.edited = true; editFor = null; renderComments(); }
      catch (e) { console.error(e); sv.disabled = false; toast(t("eSave") + errMsg(e)); }
    };
    r.append(cc, sv); f.append(ta, r); body.append(head, f); setTimeout(() => ta.focus(), 0);
  } else body.append(head, mk("p", null, c.text || ""));

  const acts = mk("div", "acts");
  const n = likeSet(c).size, liked = !!S.user && likeSet(c).has(S.user.uid);
  const lk = actBtn(liked ? "on" : "", (liked ? "♥ " : "♡ ") + (n || ""), t("like")); lk.setAttribute("aria-pressed", String(liked)); lk.onclick = () => onLike(c);
  acts.append(lk);
  if (S.user) {
    const rb = actBtn("", t("reply"));
    rb.onclick = () => { replyFor = replyFor === c.id ? null : c.id; replyDraft = isReply && replyFor ? "@" + (c.name || "") + " " : ""; renderComments(); };
    acts.append(rb);
  }
  if (S.user && S.user.uid === c.uid) {
    const eb = actBtn("", t("edit")); eb.onclick = () => { editFor = editFor === c.id ? null : c.id; editDraft = c.text || ""; renderComments(); }; acts.append(eb);
  }
  if (S.admin) { const h = actBtn("hrt" + (c.adminHeart ? " on" : ""), "❤ " + (c.adminHeart ? t("unheart") : t("heart"))); h.onclick = () => onHeart(c); acts.append(h); }
  else if (c.adminHeart) acts.append(mk("span", "act hrt on static", "❤ " + t("lovedBy")));
  if (S.user && (S.user.uid === c.uid || S.admin)) {
    const d = mk("button", "lnk", t("del")); d.type = "button";
    d.onclick = async () => {
      if (!d.dataset.s) { d.dataset.s = "1"; d.textContent = t("sure"); return; }
      try {
        const kidsToDelete = S.admin && !isReply ? (kids || []) : [];
        await Promise.all([deleteComment(id, c.id), ...kidsToDelete.map((k) => deleteComment(id, k.id))]);
        await loadComments();
      } catch (e) { toast(errMsg(e)); }
    };
    acts.append(d);
  }
  body.append(acts);

  if (S.user && replyFor === c.id) {
    const f = mk("div", "rform"), ta = document.createElement("textarea");
    ta.maxLength = 500; ta.placeholder = t("replyPh"); ta.value = replyDraft; ta.dir = "auto";
    ta.oninput = () => { replyDraft = ta.value; };
    const r = mk("div", "row"), cc = mk("button", "btn sm", t("cCancel")), pb = mk("button", "btn main sm", t("post"));
    cc.type = pb.type = "button";
    cc.onclick = () => { replyFor = null; replyDraft = ""; renderComments(); };
    pb.onclick = async () => { if (await submitComment(ta.value, top.id, pb, t("post"), c)) { replyFor = null; replyDraft = ""; renderComments(); } };
    r.append(cc, pb); f.append(ta, r); body.append(f);
    setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 0);
  }
  if (!isReply && kids && kids.length) {
    const rs = mk("div", "rps");
    kids.forEach((k) => rs.append(commentNode(k, c, null)));
    body.append(rs);
  }
  row.append(avatar(c.photo, c.name), body);
  return row;
}

function renderComments() {
  const box = document.getElementById("cbox"); if (!box) return;
  box.textContent = "";
  const top = mk("div", "cbox");
  if (S.user) {
    const ta = document.createElement("textarea"); ta.maxLength = 500; ta.placeholder = t("write"); ta.value = draft; ta.dir = "auto";
    ta.oninput = () => { draft = ta.value; cnt.textContent = ta.value.length + "/500"; };
    const row = mk("div", "row"), cnt = mk("span", null, ta.value.length + "/500");
    const b = mk("button", "btn main sm", t("post")); b.type = "button";
    b.onclick = async () => { if (await submitComment(ta.value, null, b, t("post"))) draft = ""; };
    row.append(cnt, b); top.append(ta, row);
  } else {
    top.append(mk("p", null, t("needSignIn")));
    const gb = mk("button", "btn main sm", t("signIn")); gb.type = "button";
    gb.onclick = () => signInGoogle().catch((e) => { const m = authError(e); if (m) toast(m); });
    top.append(gb);
  }
  box.append(top);
  const list = mk("div", "cl");
  const tops = comments.filter((c) => !c.parentId);
  const kidsOf = {};
  comments.filter((c) => c.parentId).reverse().forEach((c) => { (kidsOf[c.parentId] = kidsOf[c.parentId] || []).push(c); });
  if (!tops.length) { const p = mk("p", null, t("noComments")); p.style.color = "var(--dim)"; list.append(p); }
  tops.forEach((c) => list.append(commentNode(c, c, kidsOf[c.id] || [])));
  box.append(list);
}
let hashDone = false;
function focusHash() {
  const m = /^#c-([A-Za-z0-9]+)$/.exec(location.hash); if (!m) return;
  const e = document.getElementById("c-" + m[1]); if (!e) return;
  e.scrollIntoView({ block: "center", behavior: "smooth" });
  e.classList.remove("hl"); void e.offsetWidth; e.classList.add("hl");
  setTimeout(() => e.classList.remove("hl"), 2600);
}
addEventListener("hashchange", focusHash);
async function loadComments() {
  try { comments = await listComments(id); } catch (e) { console.error(e); comments = []; }
  renderComments();
  if (!hashDone && /^#c-/.test(location.hash)) { hashDone = true; setTimeout(focusHash, 150); }
}

function render() {
  root.textContent = ""; resetRatingViews();
  if (status === "cfg") return note(t("cfg"));
  if (status === "loading") return note(t("loading"));
  if (status === "missing") return note(t("notFound"));
  if (status === "error") return note(t("loadErr"));
  const g = game;
  const crumb = mk("a", "crumb", t("back")); crumb.href = "index.html#games"; root.append(crumb);

  const gh = mk("div", "gh"), gc = mk("div", "gcover");
  if (imgOk(g.cover)) { const im = document.createElement("img"); im.src = g.cover; im.alt = g.name; gc.append(im); }
  else { let h = 0; for (let i = 0; i < g.name.length; i++) h = (h * 31 + g.name.charCodeAt(i)) % 360;
    const ph = mk("div", "ph", (g.name.charAt(0) || "?").toUpperCase()); ph.style.background = "linear-gradient(135deg,hsl(" + h + ",65%,42%),hsl(" + ((h + 60) % 360) + ",65%,22%))"; gc.append(ph); }
  const info = mk("div"); info.append(mk("h1", null, g.name));
  const tags = mk("div", "tags"), gl = genreLabel(g.genre);
  if (gl) tags.append(mk("span", "tag", gl));
  (g.plat || []).forEach((p) => tags.append(mk("span", "tag", p)));
  info.append(tags);
  const sm = summary(g); sm.style.cursor = "pointer"; sm.onclick = () => { const r = document.getElementById("rate"); if (r) r.scrollIntoView({ behavior: "smooth", block: "center" }); }; info.append(sm);
  const lead = mk("p", "lead", pick(g, "textAr", "textEn")); lead.dir = "auto"; info.append(lead);
  const btns = mk("div", "btns");
  if (safeUrl(g.dlUrl) !== "#") btns.append(downloadBtn(g, true));   // direct link (big files, e.g. GitHub Release)
  else if (g.file && g.file.chunks) btns.append(downloadBtn(g));
  if (S.admin) {
    const ed = mk("button", "btn sm", t("edit")); ed.type = "button";
    ed.onclick = async () => { if (await openEditor(game)) load(); };
    const dl = mk("button", "btn sm danger", t("del")); dl.type = "button";
    dl.onclick = async () => {
      if (!dl.classList.contains("sure")) { dl.classList.add("sure"); dl.textContent = t("sure"); return; }
      dl.disabled = true; try { await deleteGame(id); location.href = "index.html#games"; } catch (e) { toast((e && e.message) || "?"); dl.disabled = false; }
    };
    btns.append(ed, dl);
  }
  info.append(btns, shareRow(g)); gh.append(gc, info); root.append(gh);

  const vid = ytId(g.trailer);
  if (vid) { const s = section("hTrailer"), v = mk("div", "vid"), f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + vid; f.title = g.name; f.loading = "lazy"; f.allowFullscreen = true;
    f.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture"; v.append(f); s.append(v); root.append(s); }
  const sh = shots.filter((x) => imgOk(x.data));
  if (sh.length) { const s = section("hShots"), grid = mk("div", "shots");
    sh.forEach((x, i) => { const b = mk("button"); b.type = "button"; const im = document.createElement("img"); im.src = x.data; im.alt = g.name + " " + (i + 1); im.loading = "lazy"; b.append(im); b.onclick = () => lightbox(i); grid.append(b); });
    shots = sh; s.append(grid); root.append(s); }
  const long = pick(g, "longAr", "longEn");
  if (long) { const s = section("hAboutG"), p = mk("p", "long", long); p.dir = "auto"; s.append(p); root.append(s); }
  const rs = section("hRate"); rs.id = "rate"; rs.append(panel(g, () => signInGoogle().catch((e) => { const m = authError(e); if (m) toast(m); }))); root.append(rs);
  const cs = section("hComments"); const box = mk("div"); box.id = "cbox"; cs.append(box); root.append(cs);
  renderComments(); watch();
}

async function load() {
  if (!/^[a-z0-9-]{1,80}$/.test(id)) { status = "missing"; render(); return; }
  status = "loading"; render();
  try {
    game = await getGame(id);
    if (!game) { status = "missing"; render(); return; }
    shots = await getShots(id).catch(() => []);
    status = "ok"; seo(); render(); loadComments();
  } catch (e) { console.error(e); status = "error"; render(); }
}

initCommon();
onLang(() => { if (status === "ok") seo(); render(); });
onAuthChange(render);
applyLang();
if (configured) load();
