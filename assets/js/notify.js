// Notification bell: likes / replies / hearts on YOUR comments. Live (Firestore onSnapshot).
import { db, collection, doc, query, orderBy, limit, onSnapshot, updateDoc, writeBatch } from "./firebase.js";
import { t, getLang } from "./i18n.js";

let uid = null, unsub = null, items = [], host = null, open = false, lastCount = 0;

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
const ICON = { like: "♥", reply: "↩", heart: "❤" };

function ago(ts) {
  const d = ts && ts.toDate ? ts.toDate() : null; if (!d) return "";
  const s = Math.round((d.getTime() - Date.now()) / 1000), a = Math.abs(s);
  const loc = getLang() === "ar" ? "ar-EG" : "en";
  const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
  if (a < 45) return rtf.format(0, "second");
  if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (a < 86400) return rtf.format(Math.round(s / 3600), "hour");
  if (a < 2592000) return rtf.format(Math.round(s / 86400), "day");
  return d.toLocaleDateString(loc, { dateStyle: "medium" });
}
function pic(n) {
  const w = el("div", "av0");
  if (typeof n.actorPhoto === "string" && n.actorPhoto.startsWith("https://")) {
    const i = document.createElement("img"); i.src = n.actorPhoto; i.alt = ""; i.referrerPolicy = "no-referrer"; i.loading = "lazy"; w.append(i);
  } else w.append(el("div", "av", (n.actorName || "?").charAt(0).toUpperCase()));
  w.append(el("span", "ic " + n.type, ICON[n.type] || "♥"));
  return w;
}
const unread = () => items.filter((n) => n.read === false).length;

function subscribe(u) {
  if (unsub) { unsub(); unsub = null; }
  items = []; lastCount = 0; uid = u ? u.uid : null;
  if (!u || !db) return;
  const q = query(collection(db, "users", u.uid, "notifications"), orderBy("createdAt", "desc"), limit(50));
  unsub = onSnapshot(q, (s) => { items = s.docs.map((d) => ({ id: d.id, ...d.data() })); paint(); }, (e) => console.error("notifications:", e));
}
function markRead(n) {
  if (!uid || n.read !== false) return Promise.resolve();
  n.read = true; paint();
  return updateDoc(doc(db, "users", uid, "notifications", n.id), { read: true }).catch((e) => console.error(e));
}
function markAll() {
  const list = items.filter((n) => n.read === false); if (!list.length) return;
  const b = writeBatch(db);
  list.forEach((n) => { n.read = true; b.update(doc(db, "users", uid, "notifications", n.id), { read: true }); });
  paint();
  b.commit().catch((e) => console.error(e));
}
function close(focus) { if (!open) return; open = false; paint(); if (focus && host) { const b = host.querySelector(".bell"); if (b) b.focus(); } }

function hrefOf(n) {
  const okG = /^[a-z0-9-]{1,80}$/.test(n.gameId || ""), okC = /^[A-Za-z0-9]{1,60}$/.test(n.commentId || "");
  return okG ? "game.html?g=" + n.gameId + (okC ? "#c-" + n.commentId : "") : "index.html";
}
function row(n) {
  const a = el("a", "ni" + (n.read === false ? " un" : "")); a.href = hrefOf(n);
  const tx = el("div", "tx"), l1 = el("div", "ln1");
  l1.append(el("b", null, n.actorName || "?"), document.createTextNode(" " + t(n.type === "reply" ? "nReply" : n.type === "heart" ? "nHeart" : "nLike")));
  tx.append(l1);
  if (n.snippet) { const sn = el("div", "sn", n.snippet); sn.dir = "auto"; tx.append(sn); }
  tx.append(el("div", "mt", [n.gameName, ago(n.createdAt)].filter(Boolean).join(" · ")));
  a.append(pic(n), tx);
  a.onclick = async (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) { markRead(n); return; }
    e.preventDefault();
    await Promise.race([markRead(n), new Promise((r) => setTimeout(r, 500))]);
    open = false; paint();
    const m = /#c-(.+)$/.exec(a.getAttribute("href"));
    const here = location.pathname.endsWith("game.html") && new URLSearchParams(location.search).get("g") === n.gameId;
    if (here && m) { const h = "#c-" + m[1]; if (location.hash === h) dispatchEvent(new Event("hashchange")); else location.hash = h; }
    else location.href = a.getAttribute("href");
  };
  return a;
}

function paint() {
  if (!host) return;
  const oldList = host.querySelector(".nl"), keep = oldList ? oldList.scrollTop : 0;
  const old = host.querySelector(".bellw"); if (old) old.remove();
  const n = unread(), w = el("div", "bellw");
  const b = el("button", "bell"); b.type = "button"; b.innerHTML = BELL;
  b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", String(open));
  b.setAttribute("aria-label", t("nTitle") + (n ? " (" + n + ")" : ""));
  if (n) { const bd = el("span", "bd" + (n > lastCount ? " pop" : ""), n > 99 ? "99+" : String(n)); b.append(bd); }
  lastCount = n;
  b.onclick = () => { open = !open; paint(); };
  w.append(b);
  if (open) {
    const p = el("div", "npanel"); p.setAttribute("role", "dialog"); p.setAttribute("aria-label", t("nTitle"));
    const h = el("div", "nh"); h.append(el("h3", null, t("nTitle")));
    const all = el("button", "nall", t("nMarkAll")); all.type = "button"; all.disabled = !n; all.onclick = markAll; h.append(all);
    const l = el("div", "nl");
    if (!items.length) { const e = el("div", "ne"); const ic = el("div", "nei"); ic.innerHTML = BELL; e.append(ic, el("p", "t1", t("nEmpty")), el("p", "t2", t("nEmptySub"))); l.append(e); }
    else items.forEach((it) => l.append(row(it)));
    p.append(h, l); w.append(p);
    if (innerWidth <= 560) p.style.top = (b.getBoundingClientRect().bottom + 10) + "px";
    host.prepend(w); l.scrollTop = keep; return;
  }
  host.prepend(w);
}

addEventListener("pointerdown", (e) => { if (open && host) { const w = host.querySelector(".bellw"); if (w && !w.contains(e.target)) close(false); } });
addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });

// Called by common.js whenever the auth box is rebuilt. box = #auth element, user = Firebase user (or null).
export function mountBell(box, user) {
  host = user ? box : null;
  if (!user) { subscribe(null); open = false; return; }
  if (user.uid !== uid) subscribe(user);
  paint();
}
