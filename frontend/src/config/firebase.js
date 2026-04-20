import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyDNgla0ED7pdJ0udPiKcsGDZxAN286d7aA",
  authDomain: "heps-c8e96.firebaseapp.com",
  projectId: "heps-c8e96",
  storageBucket: "heps-c8e96.firebasestorage.app",
  messagingSenderId: "61382122976",
  appId: "1:61382122976:web:7123ae13abdf21e52fdf85",
  measurementId: "G-8KRFY4VY48"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

export const functions = getFunctions(app);
// Connect to the local emulator instead of the live cloud
connectFunctionsEmulator(functions, "127.0.0.1", 5001);

export default app;
