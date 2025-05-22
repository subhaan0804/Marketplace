// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth"; // Import GoogleAuthProvider
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "REMOVED_FIREBASE_API_KEY",
  authDomain: "marketplace-449aa.firebaseapp.com",
  projectId: "marketplace-449aa",
  storageBucket: "marketplace-449aa.appspot.com", // Corrected from previous reviews
  messagingSenderId: "186908253380",
  appId: "1:186908253380:web:b7fc93d3bacad6000abd91"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider(); // Create an instance of the Google provider

export { app, auth, googleProvider }; // Export googleProvider
