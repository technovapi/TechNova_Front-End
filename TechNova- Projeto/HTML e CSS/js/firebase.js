// ================================================================
// FIREBASE — CONEXÃO COM O PROJETO TECHNOVA
// ================================================================

// Importação dos serviços Firebase
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// Configuração do projeto Firebase
const firebaseConfig = {
  apiKey: "AIzaSyC0jmIG3rcSPDxH0ctcBHOsfMivbgcctR8",
  authDomain: "technova-netlify.firebaseapp.com",
  projectId: "technova-netlify",
  storageBucket: "technova-netlify.firebasestorage.app",
  messagingSenderId: "589679385431",
  appId: "1:589679385431:web:cbe260603affdce901bc12",
  measurementId: "G-KMKZLTYF4M"
};


// Inicialização do Firebase
const app = initializeApp(firebaseConfig);


// Inicialização dos serviços
export const auth = getAuth(app);
export const db = getFirestore(app);