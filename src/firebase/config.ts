import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAdLrcpfGQtYO5kV1xuRUgwgHvXBpVO88M",
  authDomain: "sakani-d85d7.firebaseapp.com",
  projectId: "sakani-d85d7",
  storageBucket: "sakani-d85d7.firebasestorage.app",
  messagingSenderId: "384980627076",
  appId: "1:384980627076:web:e217286e616b99cd065cd1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
