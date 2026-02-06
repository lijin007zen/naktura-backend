const admin = require("firebase-admin");
// Service account loaded conditionally below

// Initialize Firebase Admin
// Check if running in Cloud Functions or standard environment
if (process.env.FUNCTIONS_EMULATOR || process.env.FIREBASE_CONFIG) {
  admin.initializeApp({
    storageBucket: "mit026-lijin.firebasestorage.app"
  });
} else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  // Render / Production with Env Var
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "mit026-lijin.firebasestorage.app"
  });
} else {
  // Local development with file
  try {
    const serviceAccount = require("./firebase-service-account.json");
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: "mit026-lijin.firebasestorage.app"
    });
  } catch (e) {
    console.warn("Local firebase-service-account.json not found. Auth may fail.");
  }
}

const storage = admin.storage();
const auth = admin.auth();

module.exports = { admin, storage, auth };
