// NEPAS sync configuration
// This file is loaded before script.js.
// For GitHub Pages demos, use Firebase Realtime Database REST.

window.NEPAS_SYNC_CONFIG = {
  // Modes: "auto" | "local" | "firebase" | "http" | "off"
  // - auto: local /api/state off GitHub Pages, cloud config on GitHub Pages
  mode: "auto",

  // Local server mode (node server.js)
  localApiUrl: "/api/state",

  // Firebase REST mode (recommended for GitHub Pages demo)
  firebase: {
    databaseUrl: "https://nepasecosystem-default-rtdb.firebaseio.com",
    // Path inside the DB where NEPAS shared state is stored
    path: "nepas-demo/state",
    // Optional for protected DB rules (left empty for public/demo rules)
    authToken: ""
  },

  // Generic custom HTTP sync endpoint mode
  http: {
    readUrl: "",
    writeUrl: "",
    writeMethod: "POST",
    headers: {}
  },

  // Firebase Web App credentials (kept for reference/future SDK use).
  firebaseWeb: {
    apiKey: "AIzaSyCQWsclyJBcf2vjO8m8S1Zsy0PHEkpHL4I",
    authDomain: "nepasecosystem.firebaseapp.com",
    projectId: "nepasecosystem",
    storageBucket: "nepasecosystem.firebasestorage.app",
    messagingSenderId: "967617680067",
    appId: "1:967617680067:web:6e90a9f00566bf622c8876",
    measurementId: "G-T9NNR2Y832"
  }
};

// Optional 2FA / system email config.
// Uses the local Node server as a secure email bridge.
window.NEPAS_2FA_EMAIL = {
  provider: "server",
  apiUrl: "/api/email/send"
};

// WhatsApp delivery configuration
// Uses the local Node server as a secure Twilio webhook bridge when available.
window.NEPAS_WHATSAPP = {
  provider: "twilio-webhook",
  apiUrl: "/api/whatsapp/send"
};

// Bunny video delivery config.
// Storage credentials stay on the server. The browser only needs the public pull zone host.
window.NEPAS_BUNNY_STREAM = {
  pullZoneHost: "nepas-ecosystem.b-cdn.net",
  cdnHost: "nepas-ecosystem.b-cdn.net"
};
