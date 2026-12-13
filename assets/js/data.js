import { db, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove, query, orderBy, limit, serverTimestamp } from "./firebase.js";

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
export async function saveGame(id, f, add, rm) {
  if (!id) {
    id = await freeId(f.name);
    await setDoc(doc(db, "games", id), { ...f, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  } else {
    await setDoc(doc(db, "games", id), { ...f, updatedAt: serverTimestamp() }, { merge: true });
  }
  const base = Date.now();
  for (let i = 0; i < add.length; i++) await addDoc(collection(db, "games", id, "shots"), { data: add[i], order: base + i });
  for (const sid of rm) await deleteDoc(doc(db, "games", id, "shots", sid));
  return id;
}
export async function deleteGame(id) {
  for (const sub of ["shots", "comments"]) {
    const s = await getDocs(collection(db, "games", id, sub));
    for (const d of s.docs) await deleteDoc(d.ref);
  }
  await deleteDoc(doc(db, "games", id));
}
export async function listComments(gid) {
  const s = await getDocs(query(collection(db, "games", gid, "comments"), orderBy("createdAt", "desc"), limit(300)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export function addComment(gid, user, text, parentId) {
  const data = { uid: user.uid, name: user.displayName || "", photo: user.photoURL || "", text, likedBy: [], createdAt: serverTimestamp() };
  if (parentId) data.parentId = parentId;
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
