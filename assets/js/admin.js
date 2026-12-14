import { t, genreOptions, PLATS } from "./i18n.js";
import { mk, ytId, imgOk } from "./common.js";
import { getShots, saveGame, compressImage, MAX_FILE } from "./data.js";

const MAX_SHOTS = 8;

// Opens the add/edit dialog. Resolves with the saved game id, or null if cancelled.
export function openEditor(game) {
  return new Promise((resolve) => {
    const editing = !!game, g = game || {};
    const ov = mk("div", "ov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    const d = mk("div", "dlg"); d.append(mk("h3", null, t(editing ? "eEdit" : "eAdd")));
    const field = (label, tag, attrs, val) => {
      const l = mk("label", null, label), i = document.createElement(tag);
      for (const k in attrs) i.setAttribute(k, attrs[k]);
      if (val) i.value = val;
      l.append(i); return { l, i };
    };
    const fn = field(t("name"), "input", { type: "text", maxlength: "80" }, g.name);
    const fse = field(t("sEn"), "textarea", { maxlength: "300", dir: "ltr" }, g.textEn);
    const fsa = field(t("sAr"), "textarea", { maxlength: "300", dir: "rtl" }, g.textAr);
    const fle = field(t("lEn"), "textarea", { maxlength: "4000", dir: "ltr", rows: "5" }, g.longEn);
    const fla = field(t("lAr"), "textarea", { maxlength: "4000", dir: "rtl", rows: "5" }, g.longAr);
    const fg = field(t("genre"), "select", {});
    const o0 = mk("option", null, t("pick")); o0.value = ""; fg.i.append(o0);
    genreOptions().forEach(([k, label]) => { const o = mk("option", null, label); o.value = k; fg.i.append(o); });
    fg.i.value = g.genre || "";
    mk("div");
    const pl = mk("div", "tl", t("plats")), chips = mk("div", "chips"), boxes = [];
    PLATS.forEach((p) => {
      const l = mk("label", "chip"), c = document.createElement("input");
      c.type = "checkbox"; c.value = p; c.checked = (g.plat || []).includes(p);
      boxes.push(c); l.append(c, mk("span", null, p)); chips.append(l);
    });
    const fu = field(t("link"), "input", { type: "url", placeholder: "https://kilnader.itch.io/..." }, g.url);
    const fy = field(t("trailer"), "input", { type: "url", placeholder: "https://www.youtube.com/watch?v=..." }, g.trailer);

    // cover
    let coverData = null;
    const fc = field(t("cover"), "input", { type: "file", accept: "image/*" });
    const cprev = mk("div", "thumbs"), cimg = document.createElement("img");
    const th0 = mk("div", "th"); th0.append(cimg); cprev.append(th0);
    if (imgOk(g.cover)) cimg.src = g.cover; else cprev.hidden = true;
    fc.i.onchange = async () => {
      err.textContent = "";
      const f = fc.i.files && fc.i.files[0]; if (!f) return;
      try { coverData = await compressImage(f, 720, 0.82); cimg.src = coverData; cprev.hidden = false; }
      catch (e) { err.textContent = t("eImg"); }
    };

    const fsz = field(t("sizeTxt"), "input", { type: "text", maxLength: 30, placeholder: "1.2 GB" }, g.sizeText);
    const fdl = field(t("dlLink"), "input", { type: "url", placeholder: "https://github.com/.../releases/download/v1.0/Game.zip" }, g.dlUrl);
    // downloadable game file (any file from the device; stored in Firestore in chunks)
    let newFile = null, removeFile = false;
    const gf = field(t("gfile"), "input", { type: "file" });
    const gfHint = mk("p", "tl", t("gfHint")), gfCur = mk("div", "tl"), gfBtn = mk("button", "lnk"); gfBtn.type = "button";
    const sizeTxt = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
    const drawFile = () => {
      gfCur.textContent = ""; gfBtn.hidden = true;
      if (newFile) { gfCur.textContent = t("gfCur") + newFile.name + " (" + sizeTxt(newFile.size) + ")"; }
      else if (g.file && g.file.chunks) {
        gfBtn.hidden = false;
        if (removeFile) { gfCur.textContent = t("gfGone"); gfBtn.textContent = t("gfUndo"); }
        else { gfCur.textContent = t("gfCur") + (g.file.name || "") + (g.file.size ? " (" + sizeTxt(g.file.size) + ")" : ""); gfBtn.textContent = t("gfRm"); }
      }
      gfCur.append(gfBtn.hidden ? "" : " ", gfBtn);
    };
    gfBtn.onclick = () => { removeFile = !removeFile; drawFile(); };
    gf.i.onchange = () => {
      err.textContent = "";
      const f = gf.i.files && gf.i.files[0]; if (!f) return;
      if (f.size > MAX_FILE) { err.textContent = t("eGfBig"); gf.i.value = ""; return; }
      newFile = f; removeFile = false; drawFile();
    };
    drawFile();

    // screenshots
    let existing = [], removed = [], added = [];
    const fs = field(t("shots"), "input", { type: "file", accept: "image/*", multiple: "" });
    const thumbs = mk("div", "thumbs");
    const count = () => existing.filter((s) => !removed.includes(s.id)).length + added.length;
    const drawThumbs = () => {
      thumbs.textContent = "";
      const one = (src, onRm) => {
        const th = mk("div", "th"), im = document.createElement("img"); im.src = src;
        const b = mk("button", null, "×"); b.type = "button"; b.setAttribute("aria-label", t("rm")); b.onclick = onRm;
        th.append(im, b); thumbs.append(th);
      };
      existing.filter((s) => !removed.includes(s.id)).forEach((s) => one(s.data, () => { removed.push(s.id); drawThumbs(); }));
      added.forEach((s, i) => one(s, () => { added.splice(i, 1); drawThumbs(); }));
    };
    fs.i.onchange = async () => {
      err.textContent = "";
      for (const f of Array.from(fs.i.files || [])) {
        if (count() >= MAX_SHOTS) { err.textContent = t("eMax"); break; }
        try { added.push(await compressImage(f, 1280, 0.78)); drawThumbs(); }
        catch (e) { err.textContent = t("eImg"); }
      }
      fs.i.value = "";
    };
    if (editing) getShots(g.id).then((s) => { existing = s.filter((x) => imgOk(x.data)); drawThumbs(); }).catch(() => {});

    const err = mk("p", "err"), b = mk("div", "btns");
    const ok = mk("button", "btn main", t("save")); ok.type = "button";
    const no = mk("button", "btn", t("cancel")); no.type = "button"; b.append(ok, no);
    d.append(fn.l, fse.l, fsa.l, fle.l, fla.l, fg.l, pl, chips, fu.l, fy.l, fdl.l, fsz.l, gf.l, gfHint, gfCur, fc.l, cprev, fs.l, thumbs, err, b);
    ov.append(d); document.body.append(ov); fn.i.focus();

    const close = (v) => { document.removeEventListener("keydown", onKey); ov.remove(); resolve(v); };
    const onKey = (e) => { if (e.key === "Escape") close(null); };
    document.addEventListener("keydown", onKey);
    no.onclick = () => close(null);

    ok.onclick = async () => {
      err.textContent = "";
      const name = fn.i.value.trim(), url = fu.i.value.trim(), tr = fy.i.value.trim();
      if (!name) { err.textContent = t("eName"); return; }
      if (url && !url.startsWith("https://")) { err.textContent = t("eUrl"); return; }
      const dlu = fdl.i.value.trim();
      if (dlu && !dlu.startsWith("https://")) { err.textContent = t("eDl"); return; }
      if (tr && !ytId(tr)) { err.textContent = t("eTrailer"); return; }
      ok.disabled = true; ok.textContent = t("saving");
      try {
        const f = {
          name, textEn: fse.i.value.trim(), textAr: fsa.i.value.trim(), longEn: fle.i.value.trim(), longAr: fla.i.value.trim(),
          genre: fg.i.value, plat: boxes.filter((c) => c.checked).map((c) => c.value), url, trailer: tr, dlUrl: dlu, sizeText: fsz.i.value.trim()
        };
        if (coverData) f.cover = coverData;
        const fop = newFile ? { file: newFile } : (removeFile ? { remove: true } : null);
        const id = await saveGame(editing ? g.id : null, f, added, removed, fop, (p) => { ok.textContent = t("upl") + Math.round(p * 100) + "%"; });
        close(id);
      } catch (e) {
        err.textContent = t("eSave") + (e && e.code === "permission-denied" ? "permission denied (Firestore rules / admin only)" : ((e && e.message) || "?"));
        ok.disabled = false; ok.textContent = t("save");
      }
    };
  });
}
