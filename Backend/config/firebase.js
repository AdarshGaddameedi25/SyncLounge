const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

const localServiceAccountPath = path.join(__dirname, 'firebase-service-account.json');

const hasEnvServiceAccount =
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_PRIVATE_KEY &&
  process.env.FIREBASE_CLIENT_EMAIL;

let serviceAccount = null;

if (hasEnvServiceAccount) {
  serviceAccount = {
    type: process.env.FIREBASE_TYPE || 'service_account',
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: process.env.FIREBASE_AUTH_URI,
    token_uri: process.env.FIREBASE_TOKEN_URI,
    auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL,
    client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL,
    universe_domain: process.env.FIREBASE_UNIVERSE_DOMAIN
  };
} else if (fs.existsSync(localServiceAccountPath)) {
  serviceAccount = require(localServiceAccountPath);
}

if (!serviceAccount) {
  throw new Error(
    'Firebase credentials not found. Add Backend/config/firebase-service-account.json (ignored by git) or set FIREBASE_* environment variables.'
  );
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket:
    process.env.FIREBASE_STORAGE_BUCKET || `${serviceAccount.project_id}.appspot.com`
});

const bucket = admin.storage().bucket();

module.exports = { admin, bucket };
