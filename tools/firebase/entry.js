// the pieces of google's firebase that mcal uses. see README.md for how to turn this into lib/firebase.js
export { initializeApp } from "firebase/app";
export { initializeAuth, connectAuthEmulator, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup, signOut, deleteUser, onAuthStateChanged } from "firebase/auth";
export { initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager, doc, collection, query, where, documentId,
  onSnapshot, getDoc, getDocs, setDoc, writeBatch, deleteField, FieldPath, waitForPendingWrites, terminate, clearIndexedDbPersistence } from "firebase/firestore";
