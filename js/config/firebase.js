import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmPDb98RqAigIxgsTLJl1s-lg9fVf9hJY",
  authDomain: "yadhiras-corporation.firebaseapp.com",
  projectId: "yadhiras-corporation",
  storageBucket: "yadhiras-corporation.firebasestorage.app",
  messagingSenderId: "560948259772",
  appId: "1:560948259772:web:08830beaf7b89a140499b9",
  measurementId: "G-S89Y9ZCVF7"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);