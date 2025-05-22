// const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } = require("firebase/auth");
// const { initializeApp } = require("firebase/app");
// const {firebaseConfig} = require("../config/firebaseConfig.js")

// const firebaseApp = initializeApp(firebaseConfig);
// const auth = getAuth(firebaseApp);

// This service will now primarily deal with user profile management in your database (e.g., Firestore)
// and rely on the Firebase Admin SDK for token verification, rather than client SDK for auth operations.

const admin = require('../config/firebaseAdmin');

// async function signupWithEmail(email, password) {
//   const userCredential = await createUserWithEmailAndPassword(auth, email, password);
//   return userCredential.user;
// }

// async function loginWithEmail(email, password) {
//   const userCredential = await signInWithEmailAndPassword(auth, email, password);
//   return userCredential.user;
// }

// This function remains relevant as it uses the Admin SDK to verify a token (typically from a client-side social login)
// and can be used to create/update a user profile in your backend database.
async function verifyGoogleTokenAndPrepareUserData(idToken) {
  const decodedToken = await admin.auth().verifyIdToken(idToken);
  const uid = decodedToken.uid;
  const email = decodedToken.email;
  const name = decodedToken.name || "";
  const picture = decodedToken.picture || "";

  // Here, you might want to check if the user exists in your database
  // and create a new record or update an existing one.
  // For now, it just returns the user data from the token.
  return { uid, email, name, picture };
}

// Example function for creating/updating user profile in Firestore (or your chosen DB)
// This is a placeholder and needs to be adapted to your actual database structure and needs.
async function findOrCreateUserProfile(userData) {
  const { uid, email, name, picture, phoneNumber, username } = userData;
  const userRef = admin.firestore().collection('users').doc(uid);

  try {
    const userProfile = await admin.firestore().runTransaction(async (transaction) => {
      const doc = await transaction.get(userRef);

      if (!doc.exists) {
        console.log('Transaction: Creating new user profile for UID:', uid);
        const newProfileData = {
          uid,
          email: email || null,
          displayName: name || username || null,
          photoURL: picture || null,
          username: username || null,
          phoneNumber: phoneNumber || null,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          lastLogin: admin.firestore.FieldValue.serverTimestamp(), // Also set lastLogin on creation
        };
        transaction.set(userRef, newProfileData);
        // Return the data that will represent the userProfile for this transaction
        // Note: createdAt and lastLogin will be server timestamps, so they won't be resolved locally here.
        // We'll fetch the doc again after the transaction to get the resolved values if needed,
        // or just return the data we intended to write. For simplicity, returning the intended data.
        return newProfileData; 
      } else {
        console.log('Transaction: User profile already exists for UID:', uid, '. Updating last login.');
        const existingData = doc.data();
        const updatePayload = {
          lastLogin: admin.firestore.FieldValue.serverTimestamp(),
        };
        // Only include fields in the update if they are explicitly provided and different or new
        if (name !== undefined && name !== existingData.displayName) {
          updatePayload.displayName = name;
        }
        if (picture !== undefined && picture !== existingData.photoURL) {
          updatePayload.photoURL = picture;
        }
        if (email !== undefined && email !== existingData.email) { // If email can be updated
            updatePayload.email = email;
        }
        if (username !== undefined && username !== existingData.username) {
            updatePayload.username = username;
        }
        if (phoneNumber !== undefined && phoneNumber !== existingData.phoneNumber) {
            updatePayload.phoneNumber = phoneNumber;
        }
        
        transaction.update(userRef, updatePayload);
        // Return the existing data merged with updates.
        // For simplicity, we'll refetch outside or just know it updated.
        // Returning a representation of what the profile should look like.
        return { ...existingData, ...updatePayload };
      }
    });
    
    // To get the fully resolved data (with server timestamps), we can fetch it again
    // This is optional if the returned 'userProfile' from the transaction (which has placeholders for server timestamps) is sufficient
    const finalProfileDoc = await userRef.get();
    return finalProfileDoc.data();

  } catch (error) {
    console.error('Transaction failed for findOrCreateUserProfile UID:', uid, error);
    // Rethrow the error to be caught by the controller
    throw new Error(`Failed to find or create user profile: ${error.message}`);
  }
}


module.exports = {
  // signupWithEmail, // Removed
  // loginWithEmail, // Removed
  verifyGoogleTokenAndPrepareUserData, // Renamed from loginWithGoogle, kept for social auth token verification
  // sendPasswordReset // Removed
  findOrCreateUserProfile, // New function for profile management
};
