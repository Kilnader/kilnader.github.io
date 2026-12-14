import { mk, S, imgOk } from "./common.js";
import { t, getLang } from "./i18n.js";
import { cardRating } from "./rating.js";
import { saveNews, deleteNews, compressImage } from "./data.js";
import { deleteField } from "./firebase.js";

const TYPES = { update: "nwUpdate", upcoming: "nwSoon", release: "nwNew", news: "nwNews" };
const pic = (src) => { const i = document.createElement("img"); i.src = src; i.alt = ""; i.loading = "lazy"; return i; };

function card(p, g, reload, i, games) {
  const c = mk("article", "np rv " + (p.type || "news")); c.style.transitionDelay = Math.min(i, 4) * 80 + "ms";
  if (imgOk(p.image)) c.append(pic(p.image));
  const b = mk("div", "nb"), top = mk("div", "nt"), ar = getLang() === "ar";
  const when = p.createdAt && p.createdAt.toDate ? p.createdAt.toDate().toLocaleDateString(ar ? "ar-EG" : "en-US", { dateStyle: "medium" }) : "";
  top.append(mk("span", "nty", t(TYPES[p.type] || "nwNews")), mk("span", "d", when));
  const h = mk("h3", null, p.title || ""), tx = mk("p", null, (ar ? (p.textAr || p.textEn) : (p.textEn || p.textAr)) || "");
  h.dir = tx.dir = "auto"; b.append(top, h, tx);
  if (g) {
    const a = mk("a", "ng"), th = mk("div", "gt"), nm = mk("div", "gn");
    a.href = "game.html?g=" + encodeURIComponent(g.id); if (imgOk(g.cover)) th.append(pic(g.cover));
    nm.append(mk("b", null, g.name), cardRating(g));
    a.append(th, nm, mk("span", "btn main sm", (g.file && g.file.chunks) || g.dlUrl ? t("nwGet") : t("details"))); b.append(a);
  }
  c.append(b);
  if (S.admin) {
    const bar = mk("div", "tb"), ed = mk("button", null, t("edit")), dl = mk("button", null, t("del"));
    ed.type = dl.type = "button";
    ed.onclick = async () => { if (await openNewsEditor(p, games)) reload(); };
    dl.onclick = async () => {
      if (!dl.classList.contains("sure")) { dl.classList.add("sure"); dl.textContent = t("sure"); return; }
      dl.disabled = true; try { await deleteNews(p.id); } catch (e) { console.error(e); } reload();
    };
    bar.append(ed, dl); c.append(bar);
  }
  return c;
}
export function renderNews(box, posts, games, ok, reload) {
  box.textContent = "";
  if (!ok) { box.append(mk("div", "empty", t("nwErr"))); return; }
  if (!posts.length) { box.append(mk("div", "empty", t("nwNone"))); return; }
  const by = {}; games.forEach((g) => { by[g.id] = g; });
  const list = mk("div", "news" + (posts.length === 1 ? " one" : "")); posts.forEach((p, i) => list.append(card(p, by[p.gameId], reload, i, games))); box.append(list);
  const kids = [...list.children];
  if (kids.length > 4) {
    kids.slice(4).forEach((k) => { k.hidden = true; });
    const m = mk("button", "btn sm", t("nwMore")); m.type = "button";
    m.onclick = () => { kids.forEach((k) => { k.hidden = false; }); m.remove(); }; box.append(m);
  }
}
export function openNewsEditor(post, games) {
  return new Promise((resolve) => {
    const p = post || {}, ov = mk("div", "ov"), d = mk("div", "dlg"), err = mk("p", "err");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); d.append(mk("h3", null, t(post ? "nwEdit" : "nwAdd")));
    const fld = (label, el, v) => { const l = mk("label", null, label); if (v) el.value = v; l.append(el); d.append(l); return el; };
    const sel = (opts, v) => { const s = document.createElement("select"); opts.forEach(([k, n]) => { const o = mk("option", null, n); o.value = k; s.append(o); }); s.value = v || opts[0][0]; return s; };
    const inp = (o) => Object.assign(document.createElement("input"), o), ta = (dir) => Object.assign(document.createElement("textarea"), { maxLength: 500, dir });
    const ty = fld(t("nwType"), sel(Object.keys(TYPES).map((k) => [k, t(TYPES[k])]), p.type));
    const ti = fld(t("nwHead"), inp({ type: "text", maxLength: 100 }), p.title);
    const te = fld(t("sEn"), ta("ltr"), p.textEn), tr = fld(t("sAr"), ta("rtl"), p.textAr);
    const gm = fld(t("nwGame"), sel([["", "—"], ...games.map((g) => [g.id, g.name])], p.gameId));
    let img = p.image || null, cleared = false;
    const fi = fld(t("nwImg"), inp({ type: "file", accept: "image/*" }));
    fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; try { img = await compressImage(f, 960, 0.8); cleared = false; err.textContent = ""; } catch (e) { err.textContent = t("eImg"); } };
    if (imgOk(p.image)) { const rm = mk("button", "lnk", t("rm")); rm.type = "button"; rm.onclick = () => { img = null; cleared = true; rm.textContent = "✓"; }; d.append(rm); }
    const ok = mk("button", "btn main", t("save")), no = mk("button", "btn", t("cancel")), row = mk("div", "btns"); ok.type = no.type = "button"; row.append(ok, no);
    d.append(err, row); ov.append(d); document.body.append(ov); ti.focus();
    const close = (v) => { document.removeEventListener("keydown", key); ov.remove(); resolve(v); };
    const key = (e) => { if (e.key === "Escape") close(false); };
    document.addEventListener("keydown", key); no.onclick = () => close(false);
    ok.onclick = async () => {
      const title = ti.value.trim(), tE = te.value.trim(), tA = tr.value.trim();
      if (!title || (!tE && !tA)) { err.textContent = t("nwNeed"); return; }
      ok.disabled = true; ok.textContent = t("saving");
      const gg = games.find((g) => g.id === gm.value);
      const f = { type: ty.value, title, textEn: tE, textAr: tA, gameId: gm.value, gameName: gg ? gg.name : "" };
      if (img && img !== p.image) f.image = img; else if (cleared) f.image = deleteField();
      try { await saveNews(post ? post.id : null, f); close(true); }
      catch (e) { err.textContent = t("eSave") + (e && e.code === "permission-denied" ? "permission denied (publish firestore.rules)" : ((e && e.message) || "?")); ok.disabled = false; ok.textContent = t("save"); }
    };
  });
}
