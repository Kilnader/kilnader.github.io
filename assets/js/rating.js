import { mk, S, toast } from "./common.js";
import { t } from "./i18n.js";
import { getMyRating, saveRating } from "./data.js";

const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.94 6.1 6.56.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.56-.9z"/></svg>';
const views = [];
export const resetRatingViews = () => { views.length = 0; };
export const avgOf = (g) => (g && g.ratingCount > 0 ? g.ratingSum / g.ratingCount : 0);
const five = () => { const d = mk("span", "five"); d.innerHTML = STAR.repeat(5); return d; };

// Read-only stars with partial fill (avg out of 5)
export function stars(avg) {
  const s = mk("span", "stars"), f = mk("span", "fw");
  f.append(five()); s.append(five(), f); s.style.setProperty("--p", avg * 20 + "%");
  return s;
}
// Compact row for the game card on the home page
export function cardRating(g) {
  const r = mk("div", "rt"), a = avgOf(g);
  r.append(stars(a));
  if (a) r.append(mk("b", "rn", a.toFixed(1)), mk("span", "rc", "(" + g.ratingCount + ")")); else r.append(mk("span", "rn dim", t("noRate")));
  if (g.downloads) r.append(mk("span", "rc", "⬇ " + g.downloads));
  return r;
}
// Average + stars + count. Registers itself so it animates when a new rating is posted.
export function summary(g, big) {
  const w = mk("div", big ? "rsum big" : "rsum"), num = mk("b", "rnum"), st = stars(avgOf(g)), cnt = mk("span", "rc");
  w.append(num, st, cnt);
  if (!big && g.downloads) w.append(mk("span", "rc dls", "⬇ " + g.downloads));
  const paint = (anim, from) => {
    const a = avgOf(g), n = g.ratingCount || 0;
    st.style.setProperty("--p", a * 20 + "%");
    cnt.textContent = a ? "(" + n + " " + t(n === 1 ? "rating" : "ratings") + ")" : t("noRate");
    if (!a) { num.textContent = "–"; return; }
    if (!anim || calm) { num.textContent = a.toFixed(1); return; }
    const t0 = performance.now(), step = (now) => { const k = Math.min(1, (now - t0) / 900); num.textContent = (from + (a - from) * (1 - Math.pow(1 - k, 3))).toFixed(1); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  paint(false); views.push(paint);
  return w;
}
function burst(b) {
  for (let i = 0; i < 8; i++) {
    const p = mk("i", "spk"), a = (i / 8) * 6.283 + Math.random() * .4, d = 28 + Math.random() * 20;
    p.style.setProperty("--dx", Math.cos(a) * d + "px"); p.style.setProperty("--dy", Math.sin(a) * d + "px");
    b.append(p); setTimeout(() => p.remove(), 850);
  }
}
const hit = (b, i) => setTimeout(() => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); if (!calm) burst(b); }, i * 120);

// Interactive "rate this game" panel: pick stars, press Post, stars pop one by one + sparks, average counts up.
export function panel(g, signIn) {
  const box = mk("div", "rpanel"), rr = mk("div", "rr");
  box.append(summary(g, true), rr);
  if (!S.user) { const b = mk("button", "btn main sm", t("signIn")); b.type = "button"; b.onclick = signIn; rr.append(mk("p", null, t("rateIn")), b); return box; }
  let mine = 0, pick = 0;
  const pk = mk("div", "pick"), label = mk("div", "plabel"), go = mk("button", "btn main sm", t("rateGo")), bs = [];
  pk.setAttribute("role", "radiogroup"); go.type = "button"; go.disabled = true;
  const show = (n) => { bs.forEach((b, i) => b.classList.toggle("on", i < n)); label.classList.remove("ok"); label.textContent = n ? t("r" + n) : t("rateHint"); };
  for (let i = 1; i <= 5; i++) {
    const b = mk("button", "ps"); b.type = "button"; b.innerHTML = STAR; b.setAttribute("role", "radio"); b.setAttribute("aria-label", i + " / 5");
    b.onmouseenter = b.onfocus = () => show(i);
    b.onclick = () => { pick = i; go.disabled = pick === mine; show(i); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); };
    bs.push(b); pk.append(b);
  }
  pk.onmouseleave = () => show(pick); pk.onfocusout = () => show(pick);
  go.onclick = async () => {
    go.disabled = true; go.textContent = t("posting");
    const prev = avgOf(g);
    try {
      const r = await saveRating(g.id, S.user.uid, pick);
      g.ratingSum = r.sum; g.ratingCount = r.count; mine = pick;
      bs.slice(0, pick).forEach(hit);
      label.textContent = t("rateOk"); label.classList.add("ok");
      setTimeout(() => views.forEach((p) => p(true, prev)), calm ? 0 : 500);
      go.textContent = t("rateUpd");
    } catch (e) {
      console.error(e); go.disabled = false; go.textContent = mine ? t("rateUpd") : t("rateGo");
      toast(t("eSave") + (e && e.code === "permission-denied" ? "permission denied (publish firestore.rules)" : ((e && e.message) || "?")));
    }
  };
  rr.append(pk, label, go); show(0);
  getMyRating(g.id, S.user.uid).then((v) => { if (v && !pick) { mine = pick = v; show(v); go.textContent = t("rateUpd"); } }).catch(() => {});
  return box;
}
