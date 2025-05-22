const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require("firebase/auth");
const { initializeApp } = require("firebase/app");

const firebaseConfig = {
    apiKey: "REMOVED_FIREBASE_API_KEY",
    authDomain: "marketplace-9117e.firebaseapp.com",
    projectId: "marketplace-9117e",
    storageBucket: "marketplace-9117e.firebasestorage.app",
    messagingSenderId: "748569860324",
    appId: "1:748569860324:web:0e149c6ddf90d6d5cf34f1",
    measurementId: "G-P23947L0V8"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);

async function signupWithEmail(email, password) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

async function loginWithEmail(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

async function loginWithGoogle(idToken) {
  const decodedToken = await admin.auth().verifyIdToken(idToken);
  const uid = decodedToken.uid;
  const email = decodedToken.email;
  const name = decodedToken.name || "";
  const picture = decodedToken.picture || "";

  return { uid, email, name, picture };
}



module.exports = {
  signupWithEmail,
  loginWithEmail,
  loginWithGoogle
};
