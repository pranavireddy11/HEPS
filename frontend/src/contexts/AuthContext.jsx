import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Register with email/password
  const register = async (email, password, username, role) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save extra user data to Firestore
    await setDoc(doc(db, 'users', user.uid), {
      username,
      email,
      role,
      createdAt: new Date().toISOString(),
    });

    // Set userData immediately so we can navigate
    const data = { username, email, role, createdAt: new Date().toISOString() };
    setUserData(data);

    return { user, role };
  };

  // Login with email/password
  const login = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch role from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      setUserData(data);
      return { user, role: data.role };
    }

    return { user, role: null };
  };

  // Google sign-in
  const signInWithGoogle = async (role) => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if user already exists in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      // New user — save to Firestore with the selected role
      await setDoc(userDocRef, {
        username: user.displayName || user.email.split('@')[0],
        email: user.email,
        role,
        profilePicture: user.photoURL || '',
        createdAt: new Date().toISOString(),
      });
      const data = { username: user.displayName, email: user.email, role, profilePicture: user.photoURL };
      setUserData(data);
      return { user, role };
    } else {
      // Existing user — use their stored role
      const data = userDoc.data();
      setUserData(data);
      return { user, role: data.role };
    }
  };

  // Logout
  const logout = async () => {
    await signOut(auth);
    setUserData(null);
  };

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userData,
    loading,
    register,
    login,
    signInWithGoogle,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
