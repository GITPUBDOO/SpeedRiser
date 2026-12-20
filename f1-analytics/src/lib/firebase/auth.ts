"use client";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseClient } from "./client";

export interface UserEntitlements {
  premium: boolean;
  owned: string[];
  email?: string | null;
  provider?: "stripe" | "razorpay" | "demo";
}

export async function signInWithGoogle(): Promise<User | null> {
  const { auth } = getFirebaseClient();
  if (!auth) throw new Error("Firebase is not configured yet. Add keys in .env.local.");
  const provider = new GoogleAuthProvider();
  const res = await signInWithPopup(auth, provider);
  return res.user;
}

export async function signInEmail(email: string, password: string): Promise<User | null> {
  const { auth } = getFirebaseClient();
  if (!auth) throw new Error("Firebase is not configured yet. Add keys in .env.local.");
  const res = await signInWithEmailAndPassword(auth, email, password);
  return res.user;
}

export async function signUpEmail(email: string, password: string): Promise<User | null> {
  const { auth } = getFirebaseClient();
  if (!auth) throw new Error("Firebase is not configured yet. Add keys in .env.local.");
  const res = await createUserWithEmailAndPassword(auth, email, password);
  return res.user;
}

export async function signOutUser(): Promise<void> {
  const { auth } = getFirebaseClient();
  if (!auth) return;
  await firebaseSignOut(auth);
}

export function listenAuth(cb: (user: User | null) => void): () => void {
  const { auth } = getFirebaseClient();
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export async function loadEntitlements(uid: string): Promise<UserEntitlements> {
  const { db } = getFirebaseClient();
  if (!db) return { premium: false, owned: [] };
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return { premium: false, owned: [] };
  const data = snap.data() as Partial<UserEntitlements>;
  return {
    premium: Boolean(data.premium),
    owned: Array.isArray(data.owned) ? data.owned : [],
    email: data.email ?? null,
    provider: data.provider,
  };
}

export async function saveEntitlements(uid: string, ent: UserEntitlements): Promise<void> {
  const { db } = getFirebaseClient();
  if (!db) return;
  await setDoc(
    doc(db, "users", uid),
    {
      premium: ent.premium,
      owned: ent.owned,
      email: ent.email ?? null,
      provider: ent.provider ?? "demo",
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

