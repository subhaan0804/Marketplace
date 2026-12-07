const admin = require("firebase-admin");

const path = require("path");

// Path to the service-account JSON downloaded from Firebase (never commit it).
const serviceAccount = require(
  path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.join(__dirname, "serviceAccountKey.json"))
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

module.exports = admin;
