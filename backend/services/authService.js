const admin = require('../config/firebaseAdmin');

async function verifyGoogleTokenAndPrepareUserData(idToken) {
  const decodedToken = await admin.auth().verifyIdToken(idToken);
  const uid = decodedToken.uid;
  const email = decodedToken.email;  const picture = decodedToken.picture || "";

  return { uid, email, picture };
}

async function findOrCreateUserProfile(userData) {
  const { uid, email, picture, phoneNumber, username } = userData;
  
  const userRef = admin.firestore().collection('users').doc(uid);

  try {
    const profileFromTransaction = await admin.firestore().runTransaction(async (transaction) => {
      const doc = await transaction.get(userRef);

      if (!doc.exists) {
        
        const newProfileData = {
          uid,
          email: email || null,
          username: username || null, // This is the critical part for new users
          photoURL: picture || null,
          phoneNumber: phoneNumber || null,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          lastLogin: admin.firestore.FieldValue.serverTimestamp(),
        };
        
        transaction.set(userRef, newProfileData);
        return newProfileData; 
      } else {
        const existingData = doc.data();
        const updatePayload = {
          lastLogin: admin.firestore.FieldValue.serverTimestamp(),
        };

        if (picture !== undefined && picture !== existingData.photoURL) {
          updatePayload.photoURL = picture;
        }
        if (email !== undefined && email !== existingData.email) {
            updatePayload.email = email;
        }

        if (username !== null && username !== undefined && username !== existingData.username) {
            updatePayload.username = username;
        }

        if (phoneNumber !== null && phoneNumber !== undefined && phoneNumber !== existingData.phoneNumber) {
            updatePayload.phoneNumber = phoneNumber;
        }
        
        transaction.update(userRef, updatePayload);
        return { ...existingData, ...updatePayload }; 
      }
    });
    
    return profileFromTransaction;

  } catch (error) {
    console.error('Transaction failed for findOrCreateUserProfile UID:', uid, error);
    throw new Error(`Failed to find or create user profile: ${error.message}`);
  }
}


module.exports = {
  verifyGoogleTokenAndPrepareUserData,
  findOrCreateUserProfile,
};
