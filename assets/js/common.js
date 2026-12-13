import { initLang, applyLang, setLang, getLang, onLang, t } from "./i18n.js";
import { mountBell } from "./notify.js";
import { configured, onAuth, signInGoogle, signOutUser, isAdminUser } from "./firebase.js";

export const S = { user: null, admin: false };
const authSubs = [];
export const onAuthChange = (f) => authSubs.push(f);
export { applyLang, onLang };

export function mk(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}
export const safeUrl = (u) => (typeof u === "string" && u.startsWith("https://") ? u : "#");
export const imgOk = (s) => typeof s === "string" && s.startsWith("data:image/");
export function ytId(u) {
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(u || "");
  return m ? m[1] : null;
}
export function toast(msg) {
  const old = document.querySelector(".toast"); if (old) old.remove();
  const el = mk("div", "toast", msg); el.setAttribute("role", "status");
  document.body.append(el);
  setTimeout(() => el.remove(), 5000);
}
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0, rootMargin: "0px 0px -6% 0px" });
export function watch() { document.querySelectorAll(".rv:not(.in)").forEach((e) => io.observe(e)); }

const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.4c-.5 2.8-2.1 5.2-4.5 6.8l7.3 5.7c4.3-4 6.9-9.9 6.9-16.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.6 2.2-8.6 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';

export function authError(e) {
  const c = (e && e.code) || "";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "";
  if (c === "auth/unauthorized-domain") return t("eDomain");
  if (c === "auth/popup-blocked") return t("eAuth") + "popup blocked";
  return t("eAuth") + ((e && e.message) || c || "?");
}
export function avatar(url, name, cls) {
  if (typeof url === "string" && url.startsWith("https://")) {
    const i = document.createElement("img"); i.src = url; i.alt = ""; i.referrerPolicy = "no-referrer"; i.loading = "lazy"; if (cls) i.className = cls; return i;
  }
  return mk("div", "av", (name || "?").charAt(0).toUpperCase());
}
function renderAuth() {
  const box = document.getElementById("auth");
  if (!box) return;
  box.textContent = "";
  if (!configured) return;
  if (!S.user) {
    mountBell(null, null);
    const b = mk("button", "gbtn"); b.type = "button"; b.innerHTML = G; b.append(mk("span", null, t("signIn")));
    b.onclick = () => signInGoogle().catch((e) => { const m = authError(e); if (m) toast(m); });
    box.append(b); return;
  }
  const me = mk("div", "me");
  me.append(avatar(S.user.photoURL, S.user.displayName), mk("span", "nm", S.user.displayName || ""));
  if (S.admin) me.append(mk("span", "badge", t("admin")));
  const o = mk("button", "lnk", t("signOut")); o.type = "button"; o.onclick = () => signOutUser();
  me.append(o); box.append(me);
  mountBell(box, S.user);
}

export function initCommon() {
  initLang();
  const lb = document.getElementById("lang");
  lb.onclick = () => setLang(getLang() === "en" ? "ar" : "en");
  onLang(() => { lb.textContent = t("other"); renderAuth(); });
  const sp = document.getElementById("spot");
  addEventListener("pointermove", (e) => { sp.style.setProperty("--x", e.clientX + "px"); sp.style.setProperty("--y", e.clientY + "px"); });
  const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();
  onAuth((u) => { S.user = u; S.admin = isAdminUser(u); renderAuth(); authSubs.forEach((f) => f()); });
}
