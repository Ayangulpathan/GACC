// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCUQYOXD5bG-yHMSR8hnm2vVA7VCdWMsxQ",
  authDomain: "gacc-larkana.firebaseapp.com",
  projectId: "gacc-larkana",
  storageBucket: "gacc-larkana.firebasestorage.app",
  messagingSenderId: "439706451386",
  appId: "1:439706451386:web:96a5cd919fad7886437183",
  measurementId: "G-M2GNTYVXP5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);