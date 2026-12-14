import { db, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove, query, orderBy, limit, serverTimestamp, Bytes, deleteField, runTransaction, increment } from "./firebase.js";

export async function listGames() {
  const s = await getDocs(query(collection(db, "games"), orderBy("createdAt", "desc")));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function getGame(id) {
  const s = await getDoc(doc(db, "games", id));
  return s.exists() ? { id: s.id, ...s.data() } : null;
}
export async function getShots(id) {
  const s = await getDocs(query(collection(db, "games", id, "shots"), orderBy("order")));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function freeId(name) {
  let base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  if (!base) base = "game-" + Date.now().toString(36);
  let id = base, n = 2;
  while ((await getDoc(doc(db, "games", id))).exists()) id = base + "-" + n++;
  return id;
}
// ---- Downloadable game file: stored in Firestore as ~900 KB chunks (no Storage plan needed) ----
export const MAX_FILE = 100 * 1024 * 1024;
const CHUNK = 900000;
const cid = (ver, i) => ver + "_" + String(i).padStart(4, "0");
const chunkRef = (gid, ver, i) => doc(db, "games", gid, "chunks", cid(ver, i));

async function deleteChunks(gid, f) {
  if (!f || !f.ver) return;
  for (let i = 0; i < f.chunks; i++) { try { await deleteDoc(chunkRef(gid, f.ver, i)); } catch (e) { /* ignore */ } }
}
async function uploadGameFile(gid, file, onProgress) {
  const ver = Date.now().toString(36), n = Math.max(1, Math.ceil(file.size / CHUNK));
  const meta = { name: file.name.slice(0, 120), size: file.size, type: file.type || "application/octet-stream", chunks: n, ver };
  try {
    for (let i = 0; i < n; i++) {
      const buf = new Uint8Array(await file.slice(i * CHUNK, (i + 1) * CHUNK).arrayBuffer());
      await setDoc(chunkRef(gid, ver, i), { ver, i, data: Bytes.fromUint8Array(buf) });
      if (onProgress) onProgress((i + 1) / n);
    }
  } catch (e) { await deleteChunks(gid, meta); throw e; }
  return meta;
}
// Reads the chunks (4 at a time) and returns the whole file as a Blob.
export async function fetchGameFile(g, onProgress) {
  const f = g.file, parts = new Array(f.chunks);
  let next = 0, done = 0;
  const worker = async () => {
    for (;;) {
      const i = next++; if (i >= f.chunks) return;
      const s = await getDoc(chunkRef(g.id, f.ver, i));
      if (!s.exists()) throw new Error("missing part " + (i + 1));
      parts[i] = s.data().data.toUint8Array();
      done++; if (onProgress) onProgress(done / f.chunks);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  const blob = new Blob(parts, { type: f.type || "application/octet-stream" });
  if (f.size && blob.size !== f.size) throw new Error("size mismatch");
  return blob;
}

// fop: null | { file: File } (add/replace) | { remove: true }
export async function saveGame(id, f, add, rm, fop, onProgress) {
  let prev = null;
  if (!id) {
    id = await freeId(f.name);
    await setDoc(doc(db, "games", id), { ...f, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  } else {
    if (fop) prev = (await getGame(id)) || null;
    await setDoc(doc(db, "games", id), { ...f, updatedAt: serverTimestamp() }, { merge: true });
  }
  if (fop && fop.file) {
    const meta = await uploadGameFile(id, fop.file, onProgress);
    await updateDoc(doc(db, "games", id), { file: meta });
    if (prev && prev.file) await deleteChunks(id, prev.file);
  } else if (fop && fop.remove && prev && prev.file) {
    await updateDoc(doc(db, "games", id), { file: deleteField() });
    await deleteChunks(id, prev.file);
  }
  const base = Date.now();
  for (let i = 0; i < add.length; i++) await addDoc(collection(db, "games", id, "shots"), { data: add[i], order: base + i });
  for (const sid of rm) await deleteDoc(doc(db, "games", id, "shots", sid));
  return id;
}
export async function deleteGame(id) {
  const g = await getGame(id);
  if (g && g.file) await deleteChunks(id, g.file);
  for (const sub of ["shots", "comments", "ratings", "dls"]) {
    const s = await getDocs(collection(db, "games", id, sub));
    for (const d of s.docs) await deleteDoc(d.ref);
  }
  await deleteDoc(doc(db, "games", id));
}
export async function listComments(gid) {
  const s = await getDocs(query(collection(db, "games", gid, "comments"), orderBy("createdAt", "desc"), limit(300)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export function addComment(gid, user, text, parentId, dev) {
  const data = { uid: user.uid, name: user.displayName || "", photo: user.photoURL || "", text, likedBy: [], createdAt: serverTimestamp() };
  if (parentId) data.parentId = parentId;
  if (dev) data.dev = true;
  return addDoc(collection(db, "games", gid, "comments"), data);
}
export const setLike = (gid, cid, uid, on) =>
  updateDoc(doc(db, "games", gid, "comments", cid), { likedBy: on ? arrayUnion(uid) : arrayRemove(uid) });
export const setHeart = (gid, cid, on) =>
  updateDoc(doc(db, "games", gid, "comments", cid), { adminHeart: !!on });
// Notification for another user (doc id is fixed, so the same like/heart never notifies twice)
export const notify = (toUid, nid, data) =>
  setDoc(doc(db, "users", toUid, "notifications", nid), { ...data, read: false, createdAt: serverTimestamp() });
export const deleteComment = (gid, cid) => deleteDoc(doc(db, "games", gid, "comments", cid));

export function compressImage(file, maxW, q) {
  return new Promise((res, rej) => {
    if (!file || !file.type || !file.type.startsWith("image/")) return rej(new Error("type"));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.width, h = img.height;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
      let out = c.toDataURL("image/jpeg", q), qq = q;
      while (out.length > 700000 && qq > 0.3) { qq -= 0.1; out = c.toDataURL("image/jpeg", qq); }
      out.length > 900000 ? rej(new Error("big")) : res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("read")); };
    img.src = url;
  });
}

// ---- Ratings (1-5). Totals live on the game doc: ratingSum / ratingCount ----
export async function getMyRating(gid, uid) {
  const s = await getDoc(doc(db, "games", gid, "ratings", uid));
  return s.exists() ? s.data().value : 0;
}
export function saveRating(gid, uid, value) {
  const gr = doc(db, "games", gid), rr = doc(db, "games", gid, "ratings", uid);
  return runTransaction(db, async (tx) => {
    const g = await tx.get(gr); if (!g.exists()) throw new Error("not found");
    const r = await tx.get(rr), old = r.exists() ? r.data().value : 0, d = g.data();
    const sum = (d.ratingSum || 0) - old + value, count = (d.ratingCount || 0) + (old ? 0 : 1);
    tx.set(rr, { uid, value, updatedAt: serverTimestamp() });
    tx.update(gr, { ratingSum: sum, ratingCount: count });
    return { sum, count };
  });
}
// ---- News ----
export async function listNews() {
  const s = await getDocs(query(collection(db, "news"), orderBy("createdAt", "desc"), limit(30)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export function saveNews(id, f) {
  return id ? setDoc(doc(db, "news", id), { ...f, updatedAt: serverTimestamp() }, { merge: true })
    : addDoc(collection(db, "news"), { ...f, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}
export const deleteNews = (id) => deleteDoc(doc(db, "news", id));
// One count per account per game: the marker doc games/{gid}/dls/{uid} is created in the same transaction as the +1.
export function countDownload(gid, uid) {
  const gr = doc(db, "games", gid), dr = doc(db, "games", gid, "dls", uid);
  return runTransaction(db, async (tx) => {
    if ((await tx.get(dr)).exists()) return null;
    const g = await tx.get(gr); if (!g.exists()) return null;
    const n = (g.data().downloads || 0) + 1;
    tx.set(dr, { uid, at: serverTimestamp() }); tx.update(gr, { downloads: n });
    return n;
  });
}
export const editComment = (gid, cid, text) => updateDoc(doc(db, "games", gid, "comments", cid), { text, edited: true });
