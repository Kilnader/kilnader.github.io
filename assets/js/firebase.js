import { firebaseConfig, ADMIN_EMAIL } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAnalytics, isSupported as analyticsSupported } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { initializeFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove, onSnapshot, writeBatch, query, orderBy, limit, serverTimestamp, Bytes, deleteField, runTransaction, increment }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const configured = !!firebaseConfig.apiKey && !/PASTE/i.test(JSON.stringify(firebaseConfig));
let auth = null, db = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  // Analytics (only where the browser supports it; never breaks the site)
  analyticsSupported().then((ok) => { if (ok && firebaseConfig.measurementId) getAnalytics(app); }).catch(() => {});
}
export { auth, db };
export { collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove, onSnapshot, writeBatch, query, orderBy, limit, serverTimestamp, Bytes, deleteField, runTransaction, increment };

export const isAdminUser = (u) => !!u && u.emailVerified === true && (u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
export function signInGoogle() {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, p);
}
export const signOutUser = () => signOut(auth);
// Keeps the saved name/photo in sync with the Google account (Firebase only copies them at first sign-in).
async function syncProfile(u) {
  const p = (u.providerData || []).find((x) => x.providerId === "google.com");
  if (!p) return;
  const name = p.displayName || u.displayName, photo = p.photoURL || u.photoURL;
  if (name === u.displayName && photo === u.photoURL) return;
  try { await updateProfile(u, { displayName: name, photoURL: photo }); await u.getIdToken(true); } catch (e) { console.error("profile sync:", e); }
}
export function onAuth(cb) { if (!auth) { cb(null); return; } onAuthStateChanged(auth, async (u) => { if (u) await syncProfile(u); cb(u); }); }
