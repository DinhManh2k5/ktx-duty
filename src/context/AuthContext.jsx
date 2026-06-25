import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "../services/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userDataLoading, setUserDataLoading] = useState(true);

  async function fetchUserData(uid) {
    setUserDataLoading(true);
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = { uid, ...snap.data() };
        setUserData(data);
        return data;
      }
      setUserData(null);
      return null;
    } catch (err) {
      console.error("fetchUserData error:", err);
      setUserData(null);
      return null;
    } finally {
      setUserDataLoading(false);
    }
  }

  async function registerWithEmail({ fullName, studentId, email, password }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: fullName });
    await setDoc(doc(db, "users", cred.user.uid), {
      fullName,
      studentId,
      email,
      photoURL: "",
      roomCode: null,
      role: null,
      createdAt: serverTimestamp(),
    });
    await fetchUserData(cred.user.uid);
    return cred.user;
  }

  async function loginWithEmail(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await fetchUserData(cred.user.uid);
    return cred.user;
  }

  async function loginWithGoogle() {
    const cred = await signInWithPopup(auth, googleProvider);
    const existing = await fetchUserData(cred.user.uid);
    if (!existing) {
      return { user: cred.user, needsProfile: true };
    }
    return { user: cred.user, needsProfile: false };
  }

  async function completeGoogleProfile({
    uid,
    fullName,
    studentId,
    email,
    photoURL,
  }) {
    await setDoc(doc(db, "users", uid), {
      fullName,
      studentId,
      email,
      photoURL: photoURL || "",
      roomCode: null,
      role: null,
      createdAt: serverTimestamp(),
    });
    await fetchUserData(uid);
  }

  async function logout() {
    await signOut(auth);
    setUserData(null);
    setUserDataLoading(false);
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchUserData(user.uid);
      } else {
        setUserData(null);
        setUserDataLoading(false);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = {
    currentUser,
    userData,
    loading,
    userDataLoading,
    registerWithEmail,
    loginWithEmail,
    loginWithGoogle,
    completeGoogleProfile,
    logout,
    refreshUserData: () => currentUser && fetchUserData(currentUser.uid),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
