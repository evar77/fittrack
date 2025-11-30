import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace with your Firebase config
// Get this from Firebase Console > Project Settings > General > Your apps
const firebaseConfig = {
    apiKey: "AIzaSyD102FF0yzqRc5FdPTeZMoyL8OW1YXONHM",
    authDomain: "fitrackcloud.firebaseapp.com",
    projectId: "fitrackcloud",
    storageBucket: "fitrackcloud.firebasestorage.app",
    messagingSenderId: "117566339076",
    appId: "1:117566339076:web:bc591590c6d9adc15d1d51",
    measurementId: "G-XLNLLJH3G9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;

