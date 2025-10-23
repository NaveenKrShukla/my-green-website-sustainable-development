"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { auth } from "@/lib/firebase";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export type UserRole = "owner" | "renter";

export interface AppUser {
  uid: string;
  email: string;
  name?: string;
  role: UserRole;
  phone?: string;
  roomNumber?: string;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    params: {
      email: string;
      password: string;
      role: UserRole;
      name?: string;
      phone?: string;
      roomNumber?: string;
    }
  ) => Promise<void>;
  signOut: () => Promise<void>;
  isOwner: boolean;
  isRenter: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchUserProfile(firebaseUser: FirebaseUser): Promise<AppUser> {
  const userDocRef = doc(db, "users", firebaseUser.uid);
  const snap = await getDoc(userDocRef);
  if (snap.exists()) {
    const data = snap.data();
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email || "",
      name: data.name,
      role: data.role as UserRole,
      phone: data.phone,
      roomNumber: data.roomNumber,
    };
  }
  // If no profile exists, attempt to find a renter record by email and link minimal fields
  const email = firebaseUser.email || "";
  let role: UserRole = "renter";
  let name: string | undefined;
  let phone: string | undefined;
  let roomNumber: string | undefined;
  if (email) {
    const rentersQ = query(
      collection(db, "users"),
      where("email", "==", email),
      where("role", "==", "renter")
    );
    const results = await getDocs(rentersQ);
    if (!results.empty) {
      const d = results.docs[0].data();
      role = (d.role as UserRole) || "renter";
      name = d.name;
      phone = d.phone;
      roomNumber = d.roomNumber;
    }
  }
  // Create minimal profile
  await setDoc(userDocRef, {
    email,
    role,
    name: name || "",
    phone: phone || "",
    roomNumber: roomNumber || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return {
    uid: firebaseUser.uid,
    email,
    role,
    name,
    phone,
    roomNumber,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await fetchUserProfile(fbUser);
          setUser(profile);
        } catch (e) {
          console.error("Failed to fetch user profile", e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (params: {
    email: string;
    password: string;
    role: UserRole;
    name?: string;
    phone?: string;
    roomNumber?: string;
  }) => {
    const { email, password, role, name, phone, roomNumber } = params;
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;
    const userDocRef = doc(db, "users", uid);
    await setDoc(userDocRef, {
      email,
      role,
      name: name || "",
      phone: phone || "",
      roomNumber: roomNumber || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      signOut,
      isOwner: user?.role === "owner",
      isRenter: user?.role === "renter",
    }),
    [loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
