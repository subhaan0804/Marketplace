const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccounKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

module.exports = admin;
