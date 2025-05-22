const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } = require("firebase/auth");
const { initializeApp } = require("firebase/app");
const {firebaseConfig} = require("../config/firebaseConfig.js")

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

async function sendPasswordReset(email) {
  try {
    console.log("sending reset password request...")
    await sendPasswordResetEmail(auth, email);
    return { success: true, message: "Password reset email sent!" };
  } catch (error) {
    console.error("Error sending password reset email:", error.message);
    return { success: false, message: error.message };
  }
}


module.exports = {
  signupWithEmail,
  loginWithEmail,
  loginWithGoogle,
  sendPasswordReset
};
