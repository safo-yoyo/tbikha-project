
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBGVKrueX-O9834N01RtgW8bWupA8pPLX4",
  authDomain: "tbikha-1b102.firebaseapp.com",
  projectId: "tbikha-1b102",
  storageBucket: "tbikha-1b102.firebasestorage.app",
  messagingSenderId: "700650590093",
  appId: "1:700650590093:web:0f5e2e0321bedd26c077c4"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
