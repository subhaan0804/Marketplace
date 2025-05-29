import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "REMOVED_FIREBASE_API_KEY",
  authDomain: "marketplace-449aa.firebaseapp.com",
  projectId: "marketplace-449aa",
  storageBucket: "marketplace-449aa.appspot.com",
  messagingSenderId: "186908253380",
  appId: "1:186908253380:web:b7fc93d3bacad6000abd91"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, auth, googleProvider };
