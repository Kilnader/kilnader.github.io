import { initCommon, S, onAuthChange, onLang, applyLang, mk, imgOk, watch } from "./common.js";
import { t, getLang, genreLabel } from "./i18n.js";
import { configured } from "./firebase.js";
import { listGames, deleteGame, listNews } from "./data.js";
import { cardRating } from "./rating.js";
import { renderNews, openNewsEditor } from "./news.js";
import { loadVideos } from "./videos.js";
import { openEditor } from "./admin.js";

const grid = document.getElementById("grid"), empty = document.getElementById("empty"), addBtn = document.getElementById("addBtn");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let games = [], status = configured ? "loading" : "cfg";
const short = (g) => (getLang() === "ar" ? (g.textAr || g.textEn) : (g.textEn || g.textAr)) || "";

function cover(g) {
  const cv = mk("div", "cover");
  if (imgOk(g.cover)) { const im = document.createElement("img"); im.src = g.cover; im.alt = g.name; im.loading = "lazy"; cv.append(im); }
  else {
    let h = 0; for (let i = 0; i < g.name.length; i++) h = (h * 31 + g.name.charCodeAt(i)) % 360;
    const ph = mk("div", "ph", (g.name.charAt(0) || "?").toUpperCase());
    ph.style.background = "linear-gradient(135deg,hsl(" + h + ",65%,42%),hsl(" + ((h + 60) % 360) + ",65%,22%))"; cv.append(ph);
  }
  return cv;
}
const nSec = document.getElementById("news"), nBox = document.getElementById("newsBox"), nAdd = document.getElementById("newsAdd"), nNav = document.getElementById("navNews");
let news = [], newsOk = false;
async function reloadNews() { try { news = await listNews(); newsOk = true; } catch (e) { console.error(e); newsOk = false; } render(); }
function drawNews() {
  const show = S.admin || (newsOk && news.length > 0);
  nSec.hidden = nNav.hidden = !show; nAdd.hidden = !S.admin;
  if (show) { renderNews(nBox, news, games, newsOk, reloadNews); watch(); }
}
nAdd.onclick = async () => { if (await openNewsEditor(null, games)) reloadNews(); };
function note(msg) { empty.hidden = false; empty.textContent = msg; }

function render() {
  grid.textContent = ""; empty.hidden = true; addBtn.hidden = !S.admin; drawNews();
  if (status === "cfg") return note(t("cfg"));
  if (status === "loading") return note(t("loading"));
  if (status === "error") return note(t("loadErr"));
  if (!games.length) return note(S.admin ? t("noneAdmin") : t("soon"));
  games.forEach((g, i) => {
    const w = mk("div", "cw rv"); w.style.transitionDelay = Math.min(i, 6) * 90 + "ms";
    const a = mk("a", "card"); a.href = "game.html?g=" + encodeURIComponent(g.id);
    const p = mk("p", null, short(g)); p.dir = "auto";
    const m = mk("div", "meta"), gl = genreLabel(g.genre);
    if (gl) m.append(mk("span", "tag", gl));
    m.append(mk("span", "plat", (g.plat || []).join(", ")));
    const tb = mk("div", "t"); tb.append(mk("h3", null, g.name), cardRating(g), p, m, mk("span", "cta", t("details")));
    a.append(cover(g), tb); w.append(a);
    if (!calm) {
      a.addEventListener("pointermove", (e) => { const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; a.style.transform = "perspective(800px) rotateY(" + x * 9 + "deg) rotateX(" + (-y * 9) + "deg) translateY(-6px)"; });
      a.addEventListener("pointerleave", () => { a.style.transform = ""; });
    }
    if (S.admin) {
      const bar = mk("div", "tb");
      const ed = mk("button", null, t("edit")); ed.type = "button";
      ed.onclick = async () => { if (await openEditor(g)) load(); };
      const dl = mk("button", null, t("del")); dl.type = "button";
      dl.onclick = async () => {
        if (!dl.classList.contains("sure")) { dl.classList.add("sure"); dl.textContent = t("sure"); return; }
        dl.disabled = true; try { await deleteGame(g.id); } catch (e) { console.error(e); } load();
      };
      bar.append(ed, dl); w.append(bar);
    }
    grid.append(w);
  });
  watch();
}
async function load() {
  status = "loading"; render();
  try { games = await listGames(); status = "ok"; } catch (e) { console.error(e); status = "error"; }
  try { news = await listNews(); newsOk = true; } catch (e) { console.error(e); newsOk = false; }
  render();
}
initCommon();
onLang(render);
onAuthChange(render);
addBtn.onclick = async () => { if (await openEditor(null)) load(); };
applyLang(); watch();
if (configured) load();
loadVideos(document.getElementById("videos"), document.getElementById("vidsBox"));
